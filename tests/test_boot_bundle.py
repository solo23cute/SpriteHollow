"""Regression tests for the boot bundler's template-literal shielding.

rjsmin cannot tokenise template literals: a nested ``${...}`` template loses the
spaces around it, so ``${a} egg`` becomes ``${a}egg``. That silently merged HTML
attributes (``disabled title`` became ``disabledtitle``) and dropped words from
UI copy. ``tools/boot-bundle.py`` now shields every template literal from the
minifier and restores it exactly; these tests pin that behaviour.

    python tests/test_boot_bundle.py
    python tests/run_boot_bundle_test.py
"""

import importlib.util
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SPEC = importlib.util.spec_from_file_location('boot_bundle', ROOT / 'tools' / 'boot-bundle.py')
boot_bundle = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(boot_bundle)


class TemplateLiteralTest(unittest.TestCase):
    def test_nested_template_keeps_its_spaces(self):
        literal = '<b ${x ? "disabled" : ""} title="${y ? "Owned" : `${a} egg`}">'
        out = boot_bundle.minify_text('const s = `%s`;' % literal)
        self.assertIn(literal, out)
        self.assertNotIn('${a}egg', out)

    def test_attributes_are_not_merged(self):
        literal = "<button ${owned ? 'disabled' : ''} title=\"${owned ? 'Already owned' : `${name} egg`}\">"
        out = boot_bundle.minify_text('const card = `%s`;' % literal)
        self.assertIn(literal, out)
        self.assertNotIn('disabledtitle', out)

    def test_plain_copy_around_interpolations_survives(self):
        literal = "<small>${tier.name} · ${basePrice} 🪙</small>"
        out = boot_bundle.minify_text('const price = `%s`;' % literal)
        self.assertIn(literal, out)

    def test_escaped_backticks_and_braces_survive(self):
        literal = 'a \\` b ${c} { } ${`nested ${d}`} done'
        source = 'const s = `%s`;' % literal
        shielded, literals = boot_bundle.shield_templates(source)
        self.assertEqual(literals, ['`%s`' % literal])
        self.assertEqual(boot_bundle.restore_templates(shielded, literals), source)
        self.assertIn('`%s`' % literal, boot_bundle.minify_text(source))

    def test_multiple_templates_round_trip_byte_exact(self):
        source = "const a = `<b>${x} · ${y}</b>`;\nconst b = 'plain';\nconst c = `z ${`in ${w}`} end`;"
        shielded, literals = boot_bundle.shield_templates(source)
        self.assertEqual(len(literals), 2)
        self.assertEqual(boot_bundle.restore_templates(shielded, literals), source)

    def test_code_outside_templates_is_still_minified(self):
        out = boot_bundle.minify_text('const s = `x ${y}`;\nconst value = 1 + 2;\n')
        self.assertIn('const s=`x ${y}`', out)
        self.assertNotIn('const s = ', out)

    def test_leftover_placeholder_is_rejected(self):
        with self.assertRaises(SystemExit):
            boot_bundle.restore_templates('const s = __SHTEMPLATE_0__;', [])

    def test_regex_with_quotes_does_not_hide_templates(self):
        source = """const cleaned = value.replace(/[&<>"']/g, '');
const card = `<b ${x ? "disabled" : ""} title="${y ? 'Owned' : `${name} egg`}">`;"""
        shielded, literals = boot_bundle.shield_templates(source)
        outer = "`<b ${x ? \"disabled\" : \"\"} title=\"${y ? 'Owned' : `${name} egg`}\">`"
        self.assertEqual(literals, [outer])
        self.assertEqual(boot_bundle.restore_templates(shielded, literals), source)
        self.assertIn(outer, boot_bundle.minify_text(source))

    def test_slashes_do_not_hide_later_templates(self):
        cases = [
            ('const re = /`/;\nconst t = `x ${y} z`;', '`x ${y} z`'),
            ('const re = /["\\/]/g;\nconst t = `a ${b} c`;', '`a ${b} c`'),
            ('const half = total / 2;\nconst t = `x ${y} z`;', '`x ${y} z`'),
        ]
        for source, template in cases:
            with self.subTest(source=source):
                shielded, literals = boot_bundle.shield_templates(source)
                self.assertEqual(literals, [template])
                self.assertEqual(boot_bundle.restore_templates(shielded, literals), source)

    def test_built_core_has_no_placeholder(self):
        bundle = ROOT / 'src' / 'boot' / 'core.min.js'
        if not bundle.is_file():
            self.fail('src/boot/core.min.js is missing; build it and commit the boot bundle')
        self.assertNotIn(boot_bundle.TEMPLATE_PREFIX, bundle.read_text(encoding='utf-8'))


if __name__ == '__main__':
    unittest.main()
