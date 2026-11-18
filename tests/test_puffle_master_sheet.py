"""Checks the 16 x 16 Sprite Puffle master sheet and its manifest.

Run with `python -m unittest tests.test_puffle_master_sheet`. No browser or
network is needed: the test reads the same files the runtime loader fetches.
"""

import json
import unittest
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'assets' / 'lumi' / 'puffle-master-sheet.json'
PALETTES = ROOT / 'assets' / 'lumi' / 'puffle-master-palettes.json'
BREEDS = {
    'sp_sprite', 'sp_blossom', 'sp_frost', 'sp_sunbeam', 'sp_moonmist',
    'sp_forest', 'sp_bubble', 'sp_storm', 'sp_dream', 'sp_rainbow', 'sp_ancient',
}


class PuffleMasterSheetTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads(MANIFEST.read_text(encoding='utf-8'))
        cls.palettes = json.loads(PALETTES.read_text(encoding='utf-8'))

    def test_grid_is_sixteen_by_sixteen_at_64px(self):
        m = self.manifest
        self.assertEqual((m['columns'], m['rows'], m['slots']), (16, 16, 256))
        self.assertEqual(m['cell'], {'width': 64, 'height': 64})
        self.assertEqual(m['size'], {'width': 1024, 'height': 1024})

    def test_every_slot_is_used_once(self):
        used = []
        for clip in self.manifest['clips'].values():
            self.assertIn(clip['row'], range(1, 17))
            self.assertEqual(clip['slots'], [i + 1 for i in clip['frames']])
            used.extend(clip['frames'])
        self.assertEqual(sorted(used), list(range(256)))
        self.assertEqual(len(self.manifest['clips']), 75)

    def test_body_and_layers_keep_the_agreed_ranges(self):
        m = self.manifest
        body = [c for c in m['clips'].values() if c['kind'] == 'body']
        self.assertTrue(body)
        self.assertTrue(all(0 <= frame <= 191 for c in body for frame in c['frames']))
        self.assertEqual(m['layers']['tail']['slots'], [193, 208])
        self.assertEqual(m['layers']['eyes']['slots'], [209, 216])
        self.assertEqual(m['layers']['mouth']['slots'], [217, 224])
        self.assertEqual(m['layers']['fx']['slots'], [225, 256])
        self.assertEqual(m['layers']['fx']['rows'], [15, 16])

    def test_photo_mode_poses_point_at_the_photo_row(self):
        expected = {
            'cutePose': [177, 178, 179, 180],
            'heroPose': [181, 182, 183, 184],
            'sleepyPose': [185, 186, 187, 188],
            'legendaryPose': [189, 190, 191, 192],
        }
        for name, slots in expected.items():
            self.assertEqual(self.manifest['clips'][name]['slots'], slots)

    def test_all_eleven_breeds_have_a_palette_and_fx_override(self):
        palettes = self.palettes['palettes']
        self.assertEqual(set(palettes), BREEDS)
        self.assertEqual(set(self.manifest['fxOverrides']), BREEDS)
        for key, palette in palettes.items():
            for field in ('body', 'secondary', 'belly', 'iris', 'eyeShadow', 'accent', 'accentLight'):
                self.assertRegex(palette[field], r'^#[0-9A-F]{6}$', (key, field))
            override = self.manifest['fxOverrides'][key]
            self.assertIn(override['clip'], self.manifest['clips'], key)
            self.assertRegex(override['tint'], r'^#[0-9A-F]{6}$', key)

    def test_atlas_is_present_and_no_cell_is_empty(self):
        image = Image.open(ROOT / self.manifest['image'])
        self.assertEqual(image.size, (1024, 1024))
        self.assertEqual(image.mode, 'RGBA')
        empty = []
        for index in range(256):
            x, y = (index % 16) * 64, (index // 16) * 64
            if image.crop((x, y, x + 64, y + 64)).getbbox() is None:
                empty.append(index + 1)
        self.assertEqual(empty, [])


if __name__ == '__main__':
    unittest.main()
