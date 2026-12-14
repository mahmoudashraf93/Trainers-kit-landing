# Run with bundle exec ruby _scripts/check.rb after the production build.
require "nokogiri"
require "json"
require "uri"

Dir.chdir(File.expand_path("../_site", __dir__))
origin = "https://trainerskitapp.com"
sitemap = Nokogiri::XML(File.read("sitemap.xml")) { |c| c.strict }.remove_namespaces!
urls = sitemap.xpath("//loc").map(&:text)
abort "Duplicate sitemap entries" unless urls.uniq == urls
paths = Dir.glob("**/index.html").map { |f| "/" + f.delete_suffix("index.html") }
abort "Sitemap must match the published pages" unless urls.sort == paths.map { |path| origin + path }.sort
abort "Obsolete changelog" if paths.include?("/changelog/") || File.exist?("changelog.html")
abort "Missing error page" unless File.read("404.html").include?("noindex")
abort "Missing favicon" unless File.binread("favicon.ico", 4) == "\x00\x00\x01\x00"
posts = paths.grep(%r{^/blog/.+/})
downloads = []
paths.each do |path|
  doc = Nokogiri::HTML(File.read(path.delete_prefix("/") + "index.html"), nil, "UTF-8")
  abort "Wrong canonical on #{path}" unless doc.css('link[rel="canonical"]').map { |a| a["href"] } == [origin + path]
  abort "Wrong h1 count on #{path}" unless doc.css("h1").size == 1
  doc.css("script[type='application/ld+json']").each { |script| JSON.parse(script.text) }
  doc.css("a[href], img[src], script[src], link[rel='stylesheet']").each do |node|
    href = node["href"] || node["src"]
    next unless href.start_with?("/")
    target = URI.parse(href).path
    abort "Broken link on #{path} to #{href}" unless paths.include?(target) || File.file?(target.delete_prefix("/"))
  end
  doc.css("[data-copy]").each do |button|
    abort "Missing copy target on #{path}" unless doc.at_css("#" + button["data-copy"])
  end
  if posts.include?(path)
    related = doc.css(".next-reads a").map { |a| a["href"] }
    abort "Check related guides on #{path}" unless (related & (posts - [path])).size == 2
    abort "Missing app link on #{path}" unless doc.at_css('.article-app-cta a[href="https://apps.apple.com/app/id6446181545"]')
    downloads.concat(doc.css("a[download]").map { |a| a["href"] })
  elsif path == "/"
    featured = doc.css("#templates a.resource").map { |a| a["href"] }
    abort "Check the homepage templates" unless (featured & posts).size == 3
  end
end
abort "Check published downloads" unless downloads.uniq.sort == Dir.glob("assets/downloads/*").map { |f| "/" + f }.sort
puts "Checked #{paths.size} pages, #{posts.size} posts and #{downloads.uniq.size} downloads."
