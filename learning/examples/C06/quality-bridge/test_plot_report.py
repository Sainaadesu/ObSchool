import tempfile
import unittest
from pathlib import Path

from plot_report import read_rows, summarise, build_figures, export


class ReportTests(unittest.TestCase):
    def parse(self, body):
        with tempfile.TemporaryDirectory() as folder:
            source = Path(folder) / 'input.csv'
            source.write_text(body, encoding='utf-8')
            before = source.read_bytes()
            result = read_rows(source)
            self.assertEqual(source.read_bytes(), before)
            return result

    def test_missing_is_not_zero_and_known_zero_is_counted(self):
        rows = self.parse('day,room,energy_kwh\n2026-11-01,A,0\n2026-11-02,A,\n2026-11-01,B,\n')
        self.assertEqual(summarise(rows), (
            {'room': 'A', 'known': 1, 'missing': 1, 'known_kwh': 0.0},
            {'room': 'B', 'known': 0, 'missing': 1, 'known_kwh': None},
        ))

    def test_rejects_wrong_unit_header_invalid_date_duplicate_and_number(self):
        cases = [
            'day,room,watts\n2026-11-01,A,2\n',
            'day,room,energy_kwh\n2026-02-30,A,2\n',
            'day,room,energy_kwh\n20261101,A,2\n',
            'day,room,energy_kwh\n2026-11-01,A,2\n2026-11-01,A,2\n',
            'day,room,energy_kwh\n2026-11-01, ,2\n',
            'day,room,energy_kwh\n2026-11-01,A,2,extra\n',
        ]
        for value in ('nan', 'inf', '-1', 'x'):
            cases.append(f'day,room,energy_kwh\n2026-11-01,A,{value}\n')
        for body in cases:
            with self.subTest(body=body), self.assertRaises(ValueError):
                self.parse(body)

    def test_empty_input_has_no_measured_total(self):
        self.assertEqual(summarise(self.parse('day,room,energy_kwh\n')), ())
        with self.assertRaises(ValueError):
            build_figures(())

    def test_fixture_reconciles_to_ten_known_kwh(self):
        rows = read_rows(Path(__file__).with_name('energy.csv'))
        summary = summarise(rows)
        self.assertEqual(sum(group['known_kwh'] or 0 for group in summary), 10)
        self.assertEqual(sum(group['known'] for group in summary), 5)
        self.assertEqual(sum(group['missing'] for group in summary), 1)

    def test_render_has_units_and_gap_and_exports_files_without_overwrite(self):
        from math import isnan
        import matplotlib.pyplot as plt
        source = Path(__file__).with_name('energy.csv')
        figures = build_figures(read_rows(source))
        try:
            self.assertEqual([bar.get_height() for bar in figures[0].axes[0].patches], [6, 4])
            self.assertIn('кВт·ц', figures[0].axes[0].get_ylabel())
            self.assertTrue(isnan(figures[1].axes[0].lines[0].get_ydata()[1]))
            for figure in figures:
                figure.canvas.draw()
        finally:
            for figure in figures:
                plt.close(figure)
        with tempfile.TemporaryDirectory() as folder:
            target = Path(folder) / 'report'
            report = export(source, target)
            self.assertEqual(report['summary'][0]['known_kwh'], 6)
            self.assertEqual(len(tuple(target.iterdir())), 5)
            self.assertGreater((target / 'known-total.png').stat().st_size, 1000)
            with self.assertRaises(FileExistsError):
                export(source, target)


if __name__ == '__main__':
    unittest.main()
