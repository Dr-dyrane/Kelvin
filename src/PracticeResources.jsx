import { ArrowUpRight, BookOpen, FileText } from 'lucide-react';
import { OFFICIAL_PRACTICE, INDEPENDENT_CORE, PUBLISHER_MOCK_PDF } from './typePracticeBank.js';

const links = [
  [OFFICIAL_PRACTICE, BookOpen, 'ESCO practice exams', 'Choose Core under 10th Edition.'],
  [INDEPENDENT_CORE, BookOpen, 'Independent Core practice', 'EPA608PracticeTest.net'],
  [PUBLISHER_MOCK_PDF, FileText, 'Practice test PDF', '100 questions from another publisher.'],
];

export default function PracticeResources({ T, headingRef, type }) {
  return <section className="min-w-0 space-y-2" aria-labelledby="kelvin-practice-resources">
    <h3 ref={headingRef} id="kelvin-practice-resources" tabIndex={-1} className="kelvin-type-title px-1">Practice resources</h3>
    <ul className="kelvin-identity-group kelvin-sheet-directory">
      {links.filter(([href]) => !type || href !== INDEPENDENT_CORE).map(([href, Icon, title, note]) => (
        <li key={href}>
          <a href={href} target="_blank" rel="noopener noreferrer" className="kelvin-identity-row kelvin-choice-press">
            <span className={`kelvin-identity-orb ${T.C.blue.soft}`} aria-hidden="true"><Icon /></span>
            <span className="kelvin-identity-row-label">
              <span className="kelvin-type-row-title block">{title}</span>
              {(!type || href !== OFFICIAL_PRACTICE) && <span className={`kelvin-type-caption block ${T.sub}`}>{note}</span>}
            </span>
            <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  </section>;
}
