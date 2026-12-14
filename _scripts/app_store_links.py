"""Apply only the approved en-US website URLs to an existing TrainersKit iOS draft."""
import json
import subprocess
import sys

APP = "6446181545"
LEGACY = "https://mahmoudashraf93.github.io/Trainers-kit-landing/"
SITE = "https://trainerskitapp.com/"
DRAFT = "PREPARE_FOR_SUBMISSION"


def asc(*args):
    result = subprocess.check_output(["asc", *args, "--output", "json"], text=True)
    return json.loads(result)["data"]


def one(items, label):
    if len(items) != 1:
        sys.exit(f"Expected one {label}, found {len(items)}. No changes made.")
    return items[0]


def main():
    app = asc("apps", "view", "--id", APP)
    if app["attributes"]["bundleId"] != "com.mahmoud.trainersKit":
        sys.exit("Unexpected bundle identifier. No changes made.")
    versions = asc("versions", "list", "--app", APP, "--platform", "IOS", "--state", DRAFT)
    draft = one([v for v in versions if v["attributes"].get("appStoreState") == DRAFT], "iOS draft")
    infos = asc("apps", "info", "list", "--app", APP)
    info = one([i for i in infos if i["attributes"].get("appStoreState") == DRAFT], "app info draft")
    changes = []
    targets = [
        (["--version", draft["id"]], [], [
            ("marketingUrl", "--marketing-url", SITE, None),
            ("supportUrl", "--support-url", SITE + "support/", LEGACY),
        ]),
        (["--type", "app-info", "--app", APP, "--app-info", info["id"]], ["--type", "app-info"], [
            ("privacyPolicyUrl", "--privacy-policy-url", SITE + "privacypolicy/", LEGACY + "privacypolicy/"),
        ]),
    ]
    for selector, kind, fields in targets:
        query = ["localizations", "list", *selector, "--locale", "en-US"]
        row = one(asc(*query), "en-US localization")
        if row["attributes"]["locale"] != "en-US":
            sys.exit("Unexpected locale. No changes made.")
        args = []
        for field, flag, desired, previous in fields:
            value = row["attributes"].get(field)
            if value != desired:
                if value not in (previous, None, ""):
                    sys.exit(f"{field} has changed since the audit. No changes made.")
                args.extend([flag, desired])
        if args:
            changes.append((["localizations", "update", *kind, "--id", row["id"], *args], query, fields))
    for command, query, fields in changes:
        asc(*command)
        saved = asc(*query)[0]["attributes"]
        if any(saved.get(field) != url for field, _, url, _ in fields):
            sys.exit("Apple did not confirm all the requested fields. Check the draft.")
    print("Verified marketing, support and privacy links for iOS", draft["attributes"]["versionString"])


if __name__ == "__main__":
    main()
