import unittest

import numpy as np

from oblique import calibrate, combine, height, project, solve


class CameraTest(unittest.TestCase):
    size = [1800, 1200]
    params = np.array([8., 100., 60., -.1, .4, .01, 1300.])

    def setUp(self):
        points = np.random.default_rng(42).uniform([-30, -20, 10], [30, 20, 29], (14, 3))
        self.rows = np.column_stack((points, project(points, self.params, self.size)[0]))
        self.source = dict(size=self.size, controls=self.rows, guess=[6, 90, 65, 0, .35, 0, 1220])

    def test_recover_camera_and_check_individual_ties(self):
        params, error = calibrate(self.source)
        np.testing.assert_allclose(params, self.params, atol=.0001)
        self.assertLess(error['omittedMax'], .001)
        self.rows[0, 3] += 65
        with self.assertRaisesRegex(ValueError, 'ties'):
            calibrate(self.source)

    def test_reject_flat_controls(self):
        self.rows[:, 2] = 20
        with self.assertRaisesRegex(ValueError, 'anchors'):
            solve(self.rows, self.size, self.params)

    def test_relative_height_and_rejections(self):
        p = np.array([6, 8, 21])
        a, b = project([p, p + [0, 0, 2.67]], self.params, self.size)[0]
        self.assertAlmostEqual(height(p, a + 3, b + 3, self.params, self.size)[0], 2.67)
        for base, foot, tip in [(p, b, a), (p, a, b + [18, 0]), (p, a, a - [0, 2]),
                                ([8, 130, 60], a, b), (p, a, [a[0], -1])]:
            self.assertIsNone(height(base, foot, tip, self.params, self.size))

    def test_exclude_conflicting_height_or_wrong_group(self):
        details = [dict(name='a', photo=2, laser=2.2, agrees=True),
                   dict(name='a', photo=5, laser=2, agrees=False),
                   dict(name='b', photo=3, laser=3, agrees=True)]
        self.assertEqual(combine(details, {'a'}, 1), 2.1)
        with self.assertRaises(ValueError):
            combine(details, {'a'}, 2)
