# Legal pages

The hosted terms and privacy policy for **WhataBaby** and **EagleVision
ProSight**, which Google Play requires at a public URL.

## These pages are generated, not written here

Every word comes from `LegalContent.kt` in the app, rendered by a test:

```
./gradlew testWhatababyDebugUnitTest testProsightDebugUnitTest \
    --tests "*LegalPageGeneratorTest*"
```

Editing the HTML by hand is the one thing not to do. The point of generating
it is that the published policy cannot say something the app does not: a clause
edited in the app and forgotten here would leave users agreeing to one thing
and reading another.

The two products have separate pages because the text differs — ProSight's
terms must not promise lullabies or call it a baby monitor.

## URLs

| | |
|---|---|
| WhataBaby privacy | `/whatababy/privacy.html` |
| WhataBaby terms | `/whatababy/terms.html` |
| ProSight privacy | `/eaglevision-prosight/privacy.html` |
| ProSight terms | `/eaglevision-prosight/terms.html` |

Public because Play requires an unauthenticated URL, and because a privacy
policy nobody can read is not one. No credentials or product code here.
