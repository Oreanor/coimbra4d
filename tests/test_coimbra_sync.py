"""Check the real sync sender in an isolated tree, without SSH."""
import contextlib
import io
import os
from pathlib import Path
import runpy
import shutil
import sys
import tempfile
import unittest
from unittest.mock import Mock, patch


class SyncTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name)
        self.script = root / 'scripts/coimbra-sync.py'
        self.script.parent.mkdir()
        shutil.copyfile(Path(__file__).resolve().parents[1] / 'scripts/coimbra-sync.py', self.script)
        for name in ['library/film.Mp4', 'library/videos/part.MOV', 'library/city.MKV',
                     'library/video.avi', 'sites/catalog/clip.webm', 'sites/catalog/a.m2ts']:
            path = root / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(b'LOCAL_VIDEO_BYTES')
        (root / 'library/videos/sources.tsv').write_text('archive page', encoding='utf8')
        (root / 'sites/catalog/films.html').write_text('film index', encoding='utf8')
        (root / 'sites/catalog/homeserver-links.tsv').write_text(
            'alias\ttarget\tsha256_or_quality\n'
            'library/film.Mp4\tlibrary/videos/part.MOV\tquality\n', encoding='utf8')

    def send(self, *args):
        wire = bytearray()
        process = Mock(stdin=Mock(write=wire.extend), stdout=io.BytesIO(b'{}\n'))
        process.wait.return_value = 0
        with patch.dict(sys.modules, {'coimbra_remote': Mock()}), \
                patch('subprocess.Popen', return_value=process) as start, \
                patch.object(sys, 'argv', [str(self.script), *args]), \
                contextlib.chdir(os.getcwd()), contextlib.redirect_stdout(io.StringIO()), \
                self.assertRaises(SystemExit) as result:
            runpy.run_path(str(self.script), run_name='__main__')
        return result.exception.code, start.called, wire

    def test_video_never_reaches_wire(self):
        for args in [(), ('--library-only',),
                     ('--library-only', '--resume-from', 'library/videos/sources.tsv')]:
            with self.subTest(args=args):
                code, connected, wire = self.send(*args)
                self.assertEqual(code, 0)
                self.assertTrue(connected)
                self.assertNotIn(b'LOCAL_VIDEO_BYTES', wire)
                self.assertNotIn(b'["library/film.Mp4",', wire)
                self.assertIn(b'archive page', wire)
                self.assertEqual(b'film index' in wire, not args)

    def test_old_video_resume_marker_stops_before_ssh(self):
        code, connected, wire = self.send('--library-only', '--resume-from', 'library/film.Mp4')
        self.assertIn('Video stays local', code)
        self.assertFalse(connected)
        self.assertEqual(wire, b'')


if __name__ == '__main__':
    unittest.main()
