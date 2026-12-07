const assert = require('node:assert/strict')
const { test } = require('node:test')
const { readFileSync } = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

const source = readFileSync(
    path.join(__dirname, '../src/shared/utils/construct-subscription-url/construct-subscription-url.tsx'),
    'utf8'
)
const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
}).outputText
const exportsFromModule = {}
new Function('require', 'exports', compiled)(require, exportsFromModule)
const { constructSubscriptionUrl } = exportsFromModule

test('subscription links omit repeated tokens and client format suffixes', () => {
    const token = 'a78bbcb6-86b2-4506-960b-f94d38e2474d'
    const base = `https://sub.vds-club.ru/${token}`
    for (const current of [base, `${base}/${token}`, `${base}/json`, `${base}/${token}/json`]) {
        assert.equal(constructSubscriptionUrl(current, token), base)
    }
    assert.equal(constructSubscriptionUrl(`${base}/clash`, token), base)
    assert.equal(constructSubscriptionUrl(`${base}?a=1#fragment`, token), base)
})

test('subscription links retain the route prefix and replace an old token', () => {
    const token = 'new-token'
    assert.equal(
        constructSubscriptionUrl('https://sub.vds-club.ru/sub/old-token/old-token/json', token),
        `https://sub.vds-club.ru/sub/${token}`
    )
    assert.equal(
        constructSubscriptionUrl('https://sub.vds-club.ru/custom/old-token', token),
        `https://sub.vds-club.ru/custom/${token}`
    )
})
