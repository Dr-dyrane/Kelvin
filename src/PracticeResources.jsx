import { ArrowUpRight, BookOpen, FileText } from 'lucide-react';
import { OFFICIAL_PRACTICE, INDEPENDENT_CORE, PUBLISHER_MOCK_PDF } from './typePracticeBank.js';

const typeSections = ['Type I', 'Type II', 'Type III'];

export default function PracticeResources({ T, section }) {
  const isType = typeSections.includes(section);
  const officialSection = isType ? section : 'Core';
  const links = [
    [OFFICIAL_PRACTICE, BookOpen, 'Official ESCO practice', `On ESCO, choose 10th Edition → ${officialSection}.`],
    ...(!isType ? [[INDEPENDENT_CORE, BookOpen, 'Independent Core practice', 'EPA608PracticeTest.net']] : []),
    [PUBLISHER_MOCK_PDF, FileText, 'Independent practice test PDF', '100 questions across Core and Types I–III.'],
  ];
  return <section className="min-w-0 space-y-2" aria-label="Practice resources">
    <ul className="kelvin-identity-group kelvin-sheet-directory">
      {links.map(([href, Icon, title, note]) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noopener noreferrer" className="kelvin-identity-row kelvin-choice-press">
            <span className={`kelvin-identity-orb ${T.C.blue.soft}`} aria-hidden="true"><Icon /></span>
            <span className="kelvin-identity-row-label">
              <span className="kelvin-type-row-title block">{title}</span>
              <span className={`kelvin-type-caption block ${T.sub}`}>{note}</span>
            </span>
            <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
    <p className={`kelvin-type-caption ${T.sub}`}>These are optional. Kelvin drills work offline and save your progress here; results from outside sites aren’t saved.</p>
  </section>;
}
