/**
 * How to do each move in the exercise programmes: short steps, common
 * mistakes and an easier version. The gentler programme's moves follow the
 * NHS strength, balance and flexibility pages; the others use standard
 * coaching cues. Reviewed by a doctor; images come later, once a fitness
 * instructor has checked the form.
 */
export interface Move {
  name: string;
  /** How many, or how long, when it differs from the session's sets. */
  dose?: string;
  steps: string[];
  mistakes: string[];
  easier: string;
  harder?: string;
}

const m = (name: string, steps: string[], mistakes: string[], easier: string, harder?: string, dose?: string): Move => ({
  name,
  steps,
  mistakes,
  easier,
  harder,
  dose,
});

// ---- Standard programme (body weight, filled bottles or light dumbbells)

const squat = m(
  "Squat",
  [
    "Stand with feet hip to shoulder width apart, toes turned out slightly.",
    "Push your hips back and bend your knees as if sitting on a chair. Keep your chest up.",
    "Go down until your thighs are about level with your knees, or as low as is comfortable.",
    "Push through your whole foot to stand up.",
  ],
  ["Knees falling inwards", "Heels lifting", "Rounding the back"],
  "Squat down to touch a chair seat, then stand.",
  "Hold a weight at your chest.",
);

const pressUp = m(
  "Press-up",
  [
    "Hands on the floor just wider than your shoulders, on your knees or toes.",
    "Keep a straight line from your head to your knees, or heels.",
    "Bend your elbows to lower your chest towards the floor, elbows angled back.",
    "Push back up.",
  ],
  ["Hips sagging or sticking up", "Head dropping", "Elbows flared out to the sides"],
  "Hands on a kitchen worktop or a wall.",
  "On your toes, or slower on the way down.",
);

const lunge = m(
  "Lunge, each leg",
  [
    "Stand tall, then take a long step forward.",
    "Lower your back knee towards the floor until both knees are bent to about a right angle.",
    "Keep your front knee in line with your foot.",
    "Push through the front heel to step back.",
  ],
  ["A step too short, so the front knee shoots forward", "Leaning forward", "Front knee falling inwards"],
  "A split squat (feet stay in place) holding a chair.",
  "Hold weights at your sides.",
);

const bentRow = m(
  "Bent-over row with dumbbells or filled bottles",
  [
    "Hold a weight in each hand. Bend your knees slightly and lean forward from the hips with a flat back.",
    "Let your arms hang below your shoulders.",
    "Pull the weights to your lower ribs, squeezing your shoulder blades together.",
    "Lower slowly.",
  ],
  ["Rounding the back", "Jerking the weight up", "Shrugging your shoulders to your ears"],
  "One arm at a time, with the other hand on a chair.",
  "Heavier weights.",
);

const bridge = m(
  "Glute bridge",
  [
    "Lie on your back, knees bent, feet flat and hip width apart.",
    "Squeeze your buttocks and lift your hips until there is a straight line from shoulders to knees.",
    "Hold for 2 seconds, then lower slowly.",
  ],
  ["Arching the lower back at the top", "Pushing through the toes instead of the heels"],
  "A smaller lift.",
  "One leg at a time.",
);

const ohp = m(
  "Overhead press with dumbbells or filled bottles",
  [
    "Stand or sit tall, weights at shoulder height, palms forward.",
    "Tighten your stomach muscles.",
    "Press the weights straight up until your arms are nearly straight.",
    "Lower slowly to your shoulders.",
  ],
  ["Leaning back and arching the lower back", "Locking the elbows hard"],
  "Sit on a chair with a back and use lighter weights. Skip this move if it hurts your shoulder.",
  "Heavier weights.",
);

const plank = m(
  "Plank",
  [
    "Forearms on the floor, elbows under your shoulders.",
    "Lift your body so it is in a straight line from head to heels.",
    "Tighten your stomach and buttocks. Breathe normally.",
  ],
  ["Hips sagging", "Bottom too high", "Holding your breath"],
  "On your knees, or with your forearms on a worktop.",
  "Hold for longer.",
  "Hold for 20 to 40 seconds",
);

export const STANDARD_MOVES: Move[] = [squat, pressUp, lunge, bentRow, bridge, ohp, plank];

// ---- Gentler programme (NHS strength, balance and flexibility exercises)

export const GENTLER_MOVES: Move[] = [
  m(
    "Sit to stand",
    [
      "Sit near the front of a sturdy chair, feet flat and hip width apart, leaning slightly forward.",
      "Stand up using your legs, not your arms, looking ahead.",
      "Sit back down slowly, using your hands only to guide you if needed.",
    ],
    ["Pushing off with your arms", "Dropping into the chair", "Knees falling inwards"],
    "A higher chair or a cushion, with hands on the armrests.",
    "Arms crossed, and slower on the way down.",
  ),
  m(
    "Wall press-up",
    [
      "Stand an arm's length from a wall, hands flat on it at chest height, fingers up.",
      "Keeping your back straight, bend your arms to bring your chest towards the wall, elbows close to your sides.",
      "Push back.",
    ],
    ["Bending at the hips", "Head poking forward", "Elbows flared out"],
    "Stand closer to the wall.",
    "Hands on a kitchen worktop.",
  ),
  m(
    "Step-up, each leg",
    [
      "Stand in front of the bottom stair, holding the rail.",
      "Step up with one foot, then bring the other foot up to join it.",
      "Step back down, leading with the same foot.",
    ],
    ["Pushing off the bottom foot instead of the top leg", "Rushing", "Not holding the rail"],
    "A lower step.",
    "More steps, with less hand support.",
  ),
  m(
    "Seated row with a resistance band",
    [
      "Sit tall on the floor or a chair, the band looped round your feet or a fixed point.",
      "Hold the ends with your arms straight in front.",
      "Pull your elbows back past your sides, squeezing your shoulder blades together.",
      "Return slowly.",
    ],
    ["Leaning back to pull", "Shrugging your shoulders", "Letting the band snap back"],
    "A lighter band, or hold it further along.",
    "A stronger band.",
  ),
  {
    ...bridge,
    easier:
      "If getting down to the floor is hard, use a firm bed, or do a standing leg extension instead: hold a chair back and lift one straight leg behind you without arching your back.",
  },
  m(
    "Calf raises, holding a worktop",
    ["Stand tall, holding a worktop or chair back.", "Lift both heels slowly, as far as is comfortable.", "Lower slowly."],
    ["Bouncing", "Rolling onto the outer edges of your feet", "Leaning on your hands"],
    "Hold on with both hands.",
    "Fingertips only, or no hands.",
  ),
  m(
    "Stand on one leg",
    [
      "Stand facing a worktop, fingertips on it.",
      "Lift one foot, keeping your hips level and the standing knee slightly bent.",
      "Hold, then put the foot down gently.",
    ],
    ["Leaning to one side", "Locking the standing knee", "Looking down"],
    "5 to 10 seconds, 3 times each side.",
    "A lighter touch, then no hands.",
    "20 seconds each side",
  ),
  m(
    "Heel-to-toe walk along a worktop",
    ["Stand tall next to a worktop.", "Put one heel directly in front of the toes of the other foot.", "Keep going for at least 5 steps, looking ahead."],
    ["Looking at your feet", "Taking big steps", "Going too far from the support"],
    "Keep a hand on the worktop.",
    "Move further from the worktop over time.",
    "At least 5 steps, there and back",
  ),
];

// ---- Warm-up, cool-down and stretches, for every session

export const WARM_UP =
  "Warm up for 5 minutes: march on the spot or walk slowly, roll your shoulders, swing your arms, then do 5 slow squats or sit-to-stands.";
export const COOL_DOWN = "Cool down for 5 minutes: walk slowly until your breathing settles, then do the stretches.";

export const STRETCHES: Move[] = [
  m(
    "Calf stretch",
    ["Hands on a wall, one leg forward and bent.", "The other leg back and straight, heel down, until you feel a stretch in the calf.", "Swap legs."],
    ["Lifting the back heel", "Bouncing"],
    "A shorter step back.",
  ),
  m(
    "Front of thigh",
    ["Hold a worktop.", "Bend one knee and hold the ankle behind you, knees together.", "Swap legs."],
    ["Arching the back", "Knee pulled out to the side"],
    "Loop a towel round your ankle.",
  ),
  m(
    "Back of thigh",
    ["Sit near the front of a chair, one leg straight with the heel on the floor.", "Lean forward from your hips with a straight back.", "Swap legs."],
    ["Rounding the back", "Reaching for the toes"],
    "Lean forward less.",
  ),
  m(
    "Chest",
    ["Stand tall, hands clasped behind your back or on your lower back.", "Gently squeeze your shoulder blades together."],
    ["Shrugging", "Arching the lower back"],
    "Hands on your lower back.",
  ),
];
export const STRETCH_HOLD = "Hold each for about 20 seconds without bouncing. Stretch to a mild pull, never pain.";

// ---- 3-day dumbbell workout, whole body each day

const gobletSquat = m(
  "Goblet squat",
  [
    "Hold one dumbbell upright against your chest, elbows pointing down.",
    "Feet shoulder width apart, toes turned out slightly.",
    "Push your hips back and bend your knees until your thighs are level with your knees, or as low as you can with a flat back.",
    "Drive up through your whole foot.",
  ],
  ["Knees falling inwards", "Heels lifting", "Chest dropping forward"],
  "A lighter dumbbell, or squat to a chair.",
);
const floorPress = m(
  "Floor press",
  [
    "Lie on your back, knees bent, a dumbbell in each hand above your chest, palms facing your feet.",
    "Lower the weights until your upper arms touch the floor, elbows at about 45 degrees to your body.",
    "Pause, then press back up.",
  ],
  ["Elbows flared straight out", "Bouncing your elbows off the floor", "Arching your back"],
  "Lighter weights, or press-ups against a worktop. On a bench, this becomes a bench press.",
);
const oneArmRow = m(
  "One-arm row, each side",
  [
    "Put one hand and knee on a bench or sturdy chair, back flat, a dumbbell in the other hand.",
    "Pull the dumbbell up to your hip, elbow close to your side.",
    "Lower slowly until your arm is straight.",
  ],
  ["Twisting your body to lift", "Rounding your back", "Shrugging the shoulder"],
  "A lighter dumbbell.",
);
const rdl = m(
  "Romanian deadlift",
  [
    "Stand tall, a dumbbell in each hand in front of your thighs, knees slightly bent.",
    "Push your hips back and slide the weights down the front of your legs, keeping your back flat.",
    "Stop when you feel a stretch at the back of your thighs, around knee height or just below.",
    "Squeeze your buttocks to stand back up.",
  ],
  ["Rounding your back", "Bending your knees into a squat", "Weights drifting away from your legs"],
  "Lighter weights and a shorter range.",
);
const shoulderPress = m(
  "Shoulder press",
  [
    "Stand tall, feet hip width apart, dumbbells at shoulder height, palms forward.",
    "Tighten your stomach and buttocks.",
    "Press straight up until your arms are nearly straight, then lower to your shoulders.",
  ],
  ["Leaning back", "Arching your lower back", "Pressing the weights forward instead of up"],
  "Sit on a chair with a back. Skip it if it hurts your shoulder.",
);
const plankHold = { ...plank, dose: "3 holds of 30 to 45 seconds" };

const reverseLunge = m(
  "Reverse lunge, each leg",
  [
    "Stand tall with a dumbbell in each hand at your sides.",
    "Step one foot back and lower until both knees are bent to about a right angle.",
    "Push through the front heel to return.",
  ],
  ["Front knee falling inwards", "Leaning forward", "Back knee banging the floor"],
  "No weights, holding a chair for balance.",
);
const twoArmRow = m(
  "Bent-over row, both arms",
  [
    "Hold a dumbbell in each hand. Bend your knees slightly and lean forward from the hips, back flat.",
    "Pull both weights to your lower ribs, squeezing your shoulder blades together.",
    "Lower slowly.",
  ],
  ["Rounding your back", "Standing up as you pull", "Jerking the weights"],
  "Lighter weights, or one arm at a time with a hand on a chair.",
);
const weightedBridge = m(
  "Weighted glute bridge",
  [
    "Lie on your back, knees bent, feet flat, one dumbbell resting across your hips, held with both hands.",
    "Squeeze your buttocks and lift your hips until there is a straight line from shoulders to knees.",
    "Hold for 2 seconds, then lower slowly.",
  ],
  ["Arching your lower back at the top", "Pushing through your toes"],
  "No weight.",
  "Shoulders on a bench, which makes it a hip thrust.",
);
const pressUps = { ...pressUp, name: "Press-ups", dose: "3 sets of as many good ones as you can, up to 15" };
const lateralRaise = m(
  "Lateral raise",
  [
    "Stand tall with a light dumbbell in each hand at your sides, elbows slightly bent.",
    "Raise your arms out to the sides to shoulder height.",
    "Lower slowly.",
  ],
  ["Swinging the weights", "Shrugging your shoulders", "Lifting above shoulder height"],
  "Lighter weights, or one arm at a time.",
  undefined,
  "3 sets of 10 to 15 with light weights",
);
const deadBug = m(
  "Dead bug",
  [
    "Lie on your back, arms pointing at the ceiling, knees bent at right angles above your hips.",
    "Press your lower back into the floor.",
    "Slowly lower one arm behind your head and the opposite leg towards the floor, then return and swap sides.",
  ],
  ["Lower back lifting off the floor", "Moving too fast", "Holding your breath"],
  "Move only the legs, or only the arms.",
  undefined,
  "3 sets of 8 each side",
);

const sumoDeadlift = m(
  "Sumo deadlift",
  [
    "Stand with feet wide and toes turned out, holding one heavy dumbbell by its end between your legs.",
    "Push your hips back and bend your knees, back flat, until the dumbbell is near the floor.",
    "Stand up by driving through your feet and squeezing your buttocks.",
  ],
  ["Rounding your back", "Knees falling inwards", "Lifting with your arms"],
  "A lighter dumbbell, or lower it only to mid-shin.",
);
const stepUp = m(
  "Step-up, each leg",
  [
    "Stand facing a sturdy step or low bench, a dumbbell in each hand at your sides.",
    "Put one whole foot on the step and stand up on it, pushing through that heel.",
    "Step down slowly with the other foot.",
  ],
  ["Pushing off the back foot", "Knee falling inwards", "A step so high your hips tilt"],
  "A lower step, without weights.",
);
const pausedPress = { ...floorPress, name: "Floor press with a pause", steps: [...floorPress.steps.slice(0, 2), "Pause for 2 seconds with your arms on the floor, then press back up."] };
const reverseFly = m(
  "Reverse fly",
  [
    "Hold light dumbbells and lean forward from the hips, back flat, arms hanging down, elbows soft.",
    "Raise your arms out to the sides until they are level with your body, squeezing your shoulder blades.",
    "Lower slowly.",
  ],
  ["Swinging the weights", "Rounding your back", "Shrugging"],
  "Sit on the edge of a chair and lean forward over your knees.",
  undefined,
  "3 sets of 10 to 15 with light weights",
);
const curl = m(
  "Biceps curl",
  [
    "Stand tall, a dumbbell in each hand, palms forward, upper arms by your sides.",
    "Bend your elbows to bring the weights to your shoulders.",
    "Lower slowly.",
  ],
  ["Swinging your body", "Elbows drifting forward"],
  "Lighter weights, or sit down.",
  undefined,
  "2 sets of 10 to 12",
);
const triceps = m(
  "Overhead triceps extension",
  [
    "Stand or sit tall, holding one dumbbell with both hands above your head.",
    "Bend your elbows to lower it behind your head, elbows pointing up.",
    "Straighten your arms to lift it again.",
  ],
  ["Elbows flaring out", "Arching your back"],
  "A lighter dumbbell, sitting on a chair with a back.",
  undefined,
  "2 sets of 10 to 12",
);
const carry = m(
  "Farmer's carry",
  [
    "Hold a heavy dumbbell in each hand at your sides.",
    "Stand tall, shoulders back, and walk slowly for 30 to 40 seconds.",
    "Put the weights down with a flat back, bending your knees.",
  ],
  ["Leaning to one side", "Shrugging", "Rushing"],
  "Lighter weights, or a shorter walk.",
  undefined,
  "3 walks of 30 to 40 seconds",
);

export const DUMBBELL_DAYS: { name: string; moves: Move[] }[] = [
  { name: "Dumbbell workout A", moves: [gobletSquat, floorPress, oneArmRow, rdl, shoulderPress, plankHold] },
  { name: "Dumbbell workout B", moves: [reverseLunge, twoArmRow, weightedBridge, pressUps, lateralRaise, deadBug] },
  { name: "Dumbbell workout C", moves: [sumoDeadlift, stepUp, pausedPress, reverseFly, curl, triceps, carry] },
];

export const DUMBBELL_SETS =
  "3 sets of 8 to 12 of each move unless it says otherwise, resting 60 to 90 seconds between sets. In your first 2 weeks, do 2 sets.";
export const DUMBBELL_WEIGHT =
  "Choose a weight where the last 2 repeats of each set are hard but you could still do 2 more with good form. Never lift to failure. When you can do 12 good repeats in every set, move up to the next weight.";
