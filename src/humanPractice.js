export const HUMAN_CHAPTERS = [
  'Your own card', 'Which machine?', 'What counts as a pass', 'What to bring',
  'How cooling works', 'When liquids boil', 'Read the dials', 'Get the pipes dry',
  'Earth’s sunscreen', 'What the labels warn about', 'When a mix boils', 'Oil that drinks water',
  'When old machines go', 'Catch it, clean it, reuse it', 'Moisture vs. leak', 'Leave room in the tank',
];

export const HUMAN_UNITS = {
  u1: 'Getting started', u2: 'How an AC moves heat', u3: 'Gases and their labels',
  u4: 'Care for the air', u5: 'Dry pipes and safe tanks',
};

export const HUMAN_MATCHES = [
  [['Fix machines for others', 'Get your own card'], ['Gas inside a fridge', 'Carries heat'], ['Paper test results', 'Take several business days'], ['Need help with the test?', 'Ask the test provider']],
  [['Window unit sealed at the factory', 'Small-machine card'], ['Indoor and outdoor boxes joined on site', 'Not a factory-sealed small unit'], ['Big rooftop unit', 'Card for higher-pressure machines'], ['Low-pressure chiller', 'Card for low-pressure machines']],
  [['One test section', '25 questions'], ['Smallest passing score', '18 right answers'], ['Miss one section', 'Retake that section'], ['Earn one equipment card', 'Pass the basics too']],
  [['Something to prove who you are', 'Photo ID'], ['Something to look up boiling temperatures', 'Printed chart'], ['Something for simple arithmetic', 'Basic calculator'], ['Something to keep put away', 'Phone']],
  [['Pump squeezes the gas', 'Gas gets hotter'], ['Outside coil gives up heat', 'Gas becomes liquid'], ['Liquid meets a narrow opening', 'Pressure drops'], ['Inside coil picks up heat', 'Liquid boils into gas']],
  [['Water in a pressure cooker', 'Boils hotter under pressure'], ['Liquid and gas at the changeover', 'Same boiling temperature for a pure liquid'], ['Table’s top labels', 'Tell you which cooling fluid'], ['Table’s left column', 'Shows temperatures']],
  [['Blue dial', 'Checks the lower-pressure side'], ['Red dial', 'Checks the higher-pressure side'], ['Middle hose', 'Joins the tool to other equipment'], ['Clips on a pipe', 'Read the pipe’s temperature']],
  [['Collect the old gas', 'Use a recovery machine'], ['Get leftover water out', 'Use a vacuum pump'], ['Read a very deep vacuum', 'Use the small digital gauge'], ['Where that little gauge goes', 'As far from the pump as practical']],
  [['Ozone high above Earth', 'Blocks much of the harsh sunlight'], ['Sunlight splits old cooling gases', 'Releases chlorine'], ['Chlorine breaks up an ozone molecule', 'Can return and do it again'], ['Carbon dioxide', 'The warming comparison starts here']],
  [['The letter on the label', 'How harmful it can be to breathe'], ['The number on the label', 'How readily flame spreads'], ['A 1 on the label', 'Flame did not spread in the test'], ['Gas from a barbecue bottle', 'Not a substitute for cooling equipment']],
  [['A mix behaves like one liquid', 'Boils at nearly one temperature'], ['A mix boils over a range', 'The first and last bubbles differ'], ['Checking the liquid line', 'Use the start-of-boiling temperature'], ['Checking the gas line', 'Use the end-of-boiling temperature']],
  [['A dry sponge in damp air', 'Soaks up water'], ['Oil that acts like a sponge', 'Keep it capped'], ['Pressure when warm', 'Helps sort cooling fluids'], ['Changing the oil', 'Use the kind the maker calls for']],
  [['Lost your card?', 'Ask the group that issued it'], ['Retiring a machine', 'Make sure its gas was collected'], ['Adding another gas before a release', 'Does not make the release legal'], ['A big color label', 'Does not replace written proof']],
  [['Catch the used gas', 'Keep it out of the air'], ['Clean it for the same owner', 'Reuse it without selling it to someone else'], ['Restore it to new-gas purity', 'A separate route before resale'], ['Different cooling fluids', 'Keep them in separate tanks']],
  [['Line on screen stays low and flat', 'Dry and holding'], ['Line rises and pauses', 'Water may still be inside'], ['Line keeps climbing', 'Air may be getting in'], ['Red mark on a service tube', 'Watch for gas that can catch fire']],
  [['Yellow top and gray body', 'Reusable collection tank'], ['Liquid rises to its limit', 'The float can stop the flow'], ['You need to know how much is in it', 'Trust the scale, not the sound'], ['Some one-use fittings', 'Tighten the opposite way']],
];

export const HUMAN_NUMBERS = [
  ['What’s the longest usual wait for a paper test to be graded?', 'workdays', 'Allow up to ten workdays.'],
  ['How many pounds at most can be sealed in at the factory for the small-appliance rule?', 'pounds', 'Think of a five-pound bag of flour.'],
  ['Out of 25 questions, how many must you get right?', 'right answers', 'Seventeen falls short.'],
  ['How many basic jobs can the allowed calculator do?', 'math operations', 'Add, subtract, multiply and divide.'],
  ['How many parts mark where the higher- and lower-pressure sides meet?', 'places', 'One squeezes; the other lets the pressure drop.'],
  ['At about 133 on the R-32 gauge, what temperature does the chart show?', 'degrees Fahrenheit', 'Follow R-32 across to 45°F.'],
  ['What’s the top number on the red dial in the diagram?', 'top of scale', 'Look at the very end of the red dial.'],
  ['What number is the common target on the small digital gauge when drying pipes?', 'microns (µm)', 'Aim for 500 in this example; in the shop, follow the maker’s instructions.'],
  ['Carbon dioxide is the baseline for comparing warming. What number is it given?', 'warming baseline', 'The comparison starts at one.'],
  ['For the slow-spreading flame group, what speed can the flame reach at most in the standard test?', 'centimeters per second', 'The group’s limit is ten.'],
  ['Which number family marks blends that boil over a range?', 'number family', 'It starts in the four hundreds.'],
  ['What round pressure number does the study guide use for the low-pressure cutoff at 104°F?', 'pounds per square inch (gauge)', 'The guide rounds it to about 30.'],
  ['What year is the U.S. phaseout for the last of this group of older cooling gases?', 'year', 'The final date in the guide is 2030.'],
  ['What numbered purity standard applies before the used gas is resold to someone else?', 'standard number', 'Think 700 for purity and 740 for the cleaning equipment.'],
  ['How many inches is the minimum red mark in each direction on the tube shown in the guide?', 'inches', 'Think of the width of a thumb.'],
  ['What percentage is the fill limit shown on the reusable tank?', 'percent', 'Leave the last fifth open.'],
];

export const HUMAN_REEL_CHECKS = [
  ['To check a liquid line, where on the chart do you look?', 'Where boiling starts', 'Where the last liquid disappears'],
  ['To see if pipes are dry, which tool can read the tiny pressure left?', 'A small digital vacuum gauge', 'The regular blue dial'],
  ['Sold to a new owner? How clean must used cooling gas be?', 'Tested to new-gas purity', 'Just run through a filter'],
  ['On the red-striped one-use tank shown, which way tightens?', 'Left', 'Right'],
  ['The line rises and then flattens. What might be stuck inside?', 'Water', 'A hole steadily letting air in'],
  ['Two boxes joined on site. Were they sealed at the factory as one appliance?', 'No, look at the connected pipes', 'Yes, if there’s not much gas'],
  ['Are all rubbery seals safe with every cooling fluid?', 'No, check the approved material', 'Yes, all seals are the same'],
  ['What should you NOT use to judge how full a tank is?', 'The sound of the machine', 'A scale'],
];
