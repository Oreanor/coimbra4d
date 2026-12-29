"""Regression examples from the source audit. Run with python -X utf8 sites/catalog/test_discovery.py."""
import unittest
from contents import printed, usable
from crosswalk import rows
from subjects import explicit, norm


class Discovery(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tags = rows('tags.tsv')
        cls.contents = rows('contents.tsv')

    def source(self, name):
        matches = [r for r in self.tags if r['path'].endswith('/'+name)]
        self.assertTrue(matches, name)
        return matches[0]

    def test_scopes(self):
        for name, scope in [
            ('coimbra-forum-augustan.png','conimbriga'),
            ('conimbriga-journal-61-2022.pdf','mixed'),
            ('carvalho-silva-2021-south-gaulish-sigillata-forum-aeminium.pdf','other'),
            ('sipa-2009-se-velha-ficha.pdf','coimbra'),
            ('frade-1995-urbanismo-bobadela-tae.pdf','centro'),
            ('mna-1997-portugal-romano-recursos-naturais.pdf','portugal'),
            ('liberato-2012-santarem-alporao.pdf','other'),
        ]:
            with self.subTest(name=name):
                self.assertEqual(self.source(name)['scope'], scope)
        self.assertEqual(explicit(norm('Centro histórico de Coimbra')),['coimbra'])
        self.assertEqual(explicit(norm('Vernacular architecture in central Portugal')),['centro'])
        self.assertEqual(explicit(norm('Mosaicos de Aeminium e Conímbriga')),['coimbra','conimbriga'])

    def test_review_and_derivatives(self):
        self.assertEqual(self.source('from-stone-masonry-to-emigrant-mansion.pdf')['scope'],'centro')
        self.assertIn('capela-de-santo-agostinho-cerca',self.source('Santo-Agostinho-180400.png')['objects'])
        self.assertEqual(self.source('sousa-fabrica-de-santo-antonio-cham-97-2282.pdf')['scope'],'other')
        extract=self.source('cham-97-2282/text.txt')
        self.assertEqual(extract['scope'],'other')
        self.assertIn('керамика и стекло',extract['themes'])

    def test_russian_topic_on_a_single_heading(self):
        from types import SimpleNamespace
        from find import catalog_search
        self.assertEqual(norm('Керамика Açúcar'),'керамика acucar')
        opts=SimpleNamespace(words=[],one=False,path=None,toc=True,chapter='conimbriga',subject='керамика')
        results=list(catalog_search(opts,{r['path']:r for r in self.tags}))
        self.assertTrue(any(r['pdf_page']=='59' and 'de-man-tente-' in r['path'] for r in results))
        self.assertTrue(all('керамика и стекло' in r['themes'] for r in results))

    def test_comparison(self):
        source = self.source('alarcao-2011-teatro-conimbriga.pdf')
        self.assertEqual(source['scope'],'conimbriga')
        self.assertNotIn('roman-theatre',source['objects'])
        self.assertIn('roman-theatre',source['related'])
        self.assertIn('conimbriga-theatre',source['suggested'])

    def test_duplicates(self):
        manual=self.source('vasconcelos-1885-architectura-manuelina-archive-ia.pdf')
        copy=self.source('vasconcellos-1885-architectura-manuelina.pdf')
        self.assertEqual(copy['scope'],manual['scope'])
        self.assertIn('sub-ripas',copy['suggested'])
        self.assertEqual(self.source('conimbricense/1879/p0004.jpg')['period'],'1877')

    def test_index_location(self):
        self.assertFalse(usable('\u200eC:\\scans\\img001.jpeg\u200e'))
        self.assertFalse(usable('ba-2118-p_0001_capa'))
        examples = list(printed(['Índice\nIntrodução .... 15\nBanhos públicos .... 25\nAs muralhas .... 30']))
        self.assertEqual(examples[1],('printed','',1,25,'Banhos públicos'))
        self.assertEqual(list(printed(['Índice de figuras\nFig. 1 Casa .... 2\nFig. 2 Porta .... 3\nFig. 3 Muro .... 4'])),[])

    def test_local_chapters(self):
        headings = [(r['pdf_page'],explicit(norm(r['title']))) for r in self.contents
                    if r['path'].endswith('/de-man-tente-2014-estudos-ceramica-medieval.pdf')]
        self.assertIn(('59',['conimbriga']),headings)
        self.assertIn(('81',['coimbra']),headings)
        self.assertTrue(any(r['pdf_page']=='103' and 'coimbra' in explicit(norm(r['title']))
                        for r in self.contents if r['path'].endswith('correia-2024-conimbriga-vida-cidade-lusitania.pdf')))


if __name__ == '__main__':
    unittest.main()
