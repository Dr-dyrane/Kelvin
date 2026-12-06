// Both navigation layouts render this contract. The actions remain pure data
// so adding a tab without its compact shortcut is testable.
export const STUDY_TABS = [
  { id: 'path', label: 'Path' },
  { id: 'reel', label: 'Reel' },
  { id: 'chart', label: 'Chart' },
  { id: 'lab', label: 'Lab' },
];

export function dockAction(tab, { resumed, doneCount, total, missionLabel, reelFilter, labTab, lastLabTool, recall, complete }) {
  switch (tab) {
    case 'reel': {
      const saved = reelFilter === 'Saved';
      return { label: saved ? 'All reels' : 'Saved reels', icon: saved ? 'film' : 'bookmark', command: 'reelFilter', value: saved ? 'All' : 'Saved' };
    }
    case 'chart':
      return { label: 'Compare gases', icon: 'compare', command: 'compare' };
    case 'lab': {
      const inDiagrams = labTab === 'figures';
      return { label: inDiagrams ? 'Back to tools' : 'Study diagrams', icon: inDiagrams ? 'tools' : 'book', command: 'labTool',
        value: inDiagrams ? lastLabTool : 'figures' };
    }
    case 'path':
      if (recall) return { label: 'Quick memory check', icon: 'arrow', command: 'recall' };
      if (complete) return { label: 'Core practice test', icon: 'arrow', command: 'proctor' };
      return { label: resumed ? 'Continue' : doneCount === total ? 'Review lesson' : doneCount ? 'Next lesson' : 'Start lesson',
        ariaLabel: `${resumed ? 'Continue' : 'Open lesson'}: ${missionLabel}`, icon: 'arrow', command: 'lesson' };
    default:
      return null;
  }
}
