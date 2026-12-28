import type { Metadata } from "next";
import Link from "next/link";
import LearnChrome from "@/app/learn/chrome";
import { ACTIVITIES } from "@/lib/activities";
import { DUMBBELL_MET, DUMBBELL_MINUTES } from "@/lib/exercise-plan";

export const metadata: Metadata = {
  title: "How we calculate, with sources",
  description:
    "Where every figure and recommendation in My Weight Loss Journal comes from: food databases, your daily target, protein, BMI, waist-to-height, steps, water, alcohol, exercise, fasting and safety limits, with references.",
};

interface Ref {
  id: string;
  text: string;
  href?: string;
}

// Numbered in the order they are first cited on the page.
const REFS: Ref[] = [
  { id: "usda", text: "U.S. Department of Agriculture, Agricultural Research Service. FoodData Central. Survey (FNDDS), SR Legacy and Foundation Foods datasets.", href: "https://fdc.nal.usda.gov/" },
  { id: "off", text: "Open Food Facts. A free, open database of food products from around the world, built from product labels. Open Database Licence.", href: "https://world.openfoodfacts.org/" },
  { id: "cofid", text: "Public Health England. McCance and Widdowson's The Composition of Foods Integrated Dataset (CoFID), 2021.", href: "https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid" },
  { id: "units", text: "UK Chief Medical Officers. UK Chief Medical Officers' Low Risk Drinking Guidelines. Department of Health, 2016.", href: "https://www.gov.uk/government/publications/alcohol-consumption-advice-on-low-risk-drinking" },
  { id: "mifflin", text: "Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. American Journal of Clinical Nutrition 1990;51(2):241-247.", href: "https://doi.org/10.1093/ajcn/51.2.241" },
  { id: "frankenfield", text: "Frankenfield D, Roth-Yousey L, Compher C. Comparison of predictive equations for resting metabolic rate in healthy nonobese and obese adults: a systematic review. Journal of the American Dietetic Association 2005;105(5):775-789.", href: "https://doi.org/10.1016/j.jada.2005.02.005" },
  { id: "fao", text: "FAO, WHO and UNU. Human energy requirements. Report of a Joint FAO/WHO/UNU Expert Consultation. FAO Food and Nutrition Technical Report Series 1. Rome, 2004.", href: "https://www.fao.org/4/y5686e/y5686e00.htm" },
  { id: "wishnofsky", text: "Wishnofsky M. Caloric equivalents of gained or lost weight. American Journal of Clinical Nutrition 1958;6(5):542-546.", href: "https://doi.org/10.1093/ajcn/6.5.542" },
  { id: "hall", text: "Hall KD, Sacks G, Chandramohan D, et al. Quantification of the effect of energy imbalance on bodyweight. The Lancet 2011;378(9793):826-837.", href: "https://doi.org/10.1016/S0140-6736(11)60812-X" },
  { id: "leidy", text: "Leidy HJ, Clifton PM, Astrup A, et al. The role of protein in weight loss and maintenance. American Journal of Clinical Nutrition 2015;101(6):1320S-1329S.", href: "https://doi.org/10.3945/ajcn.114.084038" },
  { id: "nice", text: "National Institute for Health and Care Excellence. Overweight and obesity management. NICE guideline NG246, 2025.", href: "https://www.nice.org.uk/guidance/ng246" },
  { id: "nhlbi", text: "National Heart, Lung, and Blood Institute. Clinical Guidelines on the Identification, Evaluation, and Treatment of Overweight and Obesity in Adults: The Evidence Report. NIH Publication 98-4083, 1998.", href: "https://www.ncbi.nlm.nih.gov/books/NBK2003/" },
  { id: "who", text: "World Health Organization. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894. Geneva, 2000.", href: "https://iris.who.int/handle/10665/42330" },
  { id: "nice-bmi", text: "National Institute for Health and Care Excellence. BMI: preventing ill health and premature death in black, Asian and other minority ethnic groups. Public health guideline PH46, 2013.", href: "https://www.nice.org.uk/guidance/ph46" },
  { id: "sacn-maternal", text: "Scientific Advisory Committee on Nutrition. Nutrition and maternal weight outcomes. SACN report, 2026.", href: "https://www.gov.uk/government/publications/nutrition-and-maternal-weight-outcomes-sacn-report" },
  { id: "nice-ng247", text: "National Institute for Health and Care Excellence. Maternal and child nutrition: nutrition and weight management in pregnancy, and nutrition in children up to 5 years. NICE guideline NG247, 2025.", href: "https://www.nice.org.uk/guidance/ng247" },
  { id: "nhs-preg-foods", text: "NHS. Foods to avoid in pregnancy.", href: "https://www.nhs.uk/pregnancy/keeping-well/foods-to-avoid/" },
  { id: "nhs-preg-vitamins", text: "NHS. Vitamins, supplements and nutrition in pregnancy.", href: "https://www.nhs.uk/pregnancy/keeping-well/vitamins-supplements-and-nutrition/" },
  { id: "nhs-bf-diet", text: "NHS. Breastfeeding and diet.", href: "https://www.nhs.uk/conditions/baby/breastfeeding-and-bottle-feeding/breastfeeding-and-lifestyle/diet/" },
  { id: "nhs-bmi", text: "NHS. Overweight and obesity in adults.", href: "https://www.nhs.uk/conditions/overweight-and-obesity/" },
  { id: "ainsworth", text: "Ainsworth BE, Haskell WL, Herrmann SD, et al. 2011 Compendium of Physical Activities: a second update of codes and MET values. Medicine and Science in Sports and Exercise 2011;43(8):1575-1581.", href: "https://doi.org/10.1249/MSS.0b013e31821ece12" },
  { id: "herrmann", text: "Herrmann SD, Willis EA, Ainsworth BE, et al. 2024 Adult Compendium of Physical Activities: a third update of the energy costs of human activities. Journal of Sport and Health Science 2024;13(1):6-12.", href: "https://doi.org/10.1016/j.jshs.2023.10.010" },
  { id: "cmo", text: "UK Chief Medical Officers. UK Chief Medical Officers' Physical Activity Guidelines. Department of Health and Social Care, 2019.", href: "https://www.gov.uk/government/publications/physical-activity-guidelines-uk-chief-medical-officers-report" },
  { id: "nhs-strength", text: "NHS. Strength exercises; Balance exercises; Flexibility exercises.", href: "https://www.nhs.uk/live-well/exercise/strength-exercises/" },
  { id: "nhs-older-activity", text: "NHS. Physical activity guidelines for older adults.", href: "https://www.nhs.uk/live-well/exercise/physical-activity-guidelines-older-adults/" },
  { id: "tudor-cadence", text: "Tudor-Locke C, Han H, Aguiar EJ, et al. How fast is fast enough? Walking cadence (steps/min) as a practical estimate of intensity in adults: a narrative review. British Journal of Sports Medicine 2018;52(12):776-788.", href: "https://doi.org/10.1136/bjsports-2017-097628" },
  { id: "paluch", text: "Paluch AE, Bajpai S, Bassett DR, et al. Daily steps and all-cause mortality: a meta-analysis of 15 international cohorts. The Lancet Public Health 2022;7(3):e219-e228.", href: "https://doi.org/10.1016/S2468-2667(21)00302-9" },
  { id: "eatwell", text: "Public Health England. The Eatwell Guide, 2016.", href: "https://www.gov.uk/government/publications/the-eatwell-guide" },
  { id: "nhs-water", text: "NHS. Water, drinks and hydration.", href: "https://www.nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition/" },
  { id: "liu", text: "Liu D, Huang Y, Huang C, et al. Calorie restriction with or without time-restricted eating in weight loss. New England Journal of Medicine 2022;386(16):1495-1504.", href: "https://doi.org/10.1056/NEJMoa2114833" },
  { id: "trepanowski", text: "Trepanowski JF, Kroeger CM, Barnosky A, et al. Effect of alternate-day fasting on weight loss, weight maintenance, and cardioprotection among metabolically healthy obese adults: a randomized clinical trial. JAMA Internal Medicine 2017;177(7):930-938.", href: "https://doi.org/10.1001/jamainternmed.2017.0936" },
  { id: "burke", text: "Burke LE, Wang J, Sevick MA. Self-monitoring in weight loss: a systematic review of the literature. Journal of the American Dietetic Association 2011;111(1):92-102.", href: "https://doi.org/10.1016/j.jada.2010.10.008" },
];

const NUM = Object.fromEntries(REFS.map((r, i) => [r.id, i + 1]));

/** A citation mark that jumps to the reference list. */
function Cite({ ids }: { ids: string[] }) {
  return (
    <sup className="ml-0.5 text-xs">
      [
      {ids.map((id, i) => (
        <span key={id}>
          {i ? ", " : ""}
          <a href={`#ref-${id}`} className="text-leaf underline-offset-2 hover:underline">{NUM[id]}</a>
        </span>
      ))}
      ]
    </sup>
  );
}

function H2({ id, children }: { id: string; children: React.ReactNode }) {
  return <h2 id={id} className="mt-10 scroll-mt-20 font-display text-2xl text-ink">{children}</h2>;
}

const walk = ACTIVITIES.find((a) => a.name === "Walking, brisk")?.met ?? 4.3;

export default function HowWeCalculatePage() {
  return (
    <LearnChrome note="These figures are estimates to help you keep a journal. They are general information, not medical advice.">
      <h1 className="mt-6 font-display text-4xl text-ink">How we calculate</h1>
      <p className="mt-3 max-w-2xl text-lg leading-relaxed text-muted">
        Every figure and recommendation in the journal comes from a published source or a stated formula. This page lists
        them all, with links, so you, or your GP, can check any number. In the app, the &ldquo;with sources&rdquo; links
        under each figure open the matching part of this page.
      </p>
      <p className="mt-3 text-sm text-muted">Last updated 18 December 2026</p>

      <nav aria-label="On this page" className="card mt-6 max-w-2xl p-4 text-sm">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          <li><a href="#food" className="text-leaf hover:underline">Calories in food and drink</a></li>
          <li><a href="#target" className="text-leaf hover:underline">Your daily calorie target</a></li>
          <li><a href="#protein" className="text-leaf hover:underline">Your protein goal</a></li>
          <li><a href="#safety" className="text-leaf hover:underline">Safety limits</a></li>
          <li><a href="#bmi" className="text-leaf hover:underline">BMI</a></li>
          <li><a href="#waist" className="text-leaf hover:underline">Waist-to-height ratio</a></li>
          <li><a href="#exercise" className="text-leaf hover:underline">Exercise</a></li>
          <li><a href="#steps" className="text-leaf hover:underline">Steps, exercise and your food target</a></li>
          <li><a href="#step-goal" className="text-leaf hover:underline">Your daily step goal</a></li>
          <li><a href="#deficit" className="text-leaf hover:underline">Your daily deficit</a></li>
          <li><a href="#water" className="text-leaf hover:underline">Water and alcohol</a></li>
          <li><a href="#fasting" className="text-leaf hover:underline">Intermittent fasting</a></li>
          <li><a href="#checkin" className="text-leaf hover:underline">Weekly check-in and GP report</a></li>
          <li><a href="#coach" className="text-leaf hover:underline">The coach and Learn articles</a></li>
          <li><a href="#limits" className="text-leaf hover:underline">How precise these figures are</a></li>
          <li><a href="#references" className="text-leaf hover:underline">References</a></li>
        </ul>
      </nav>

      <div className="max-w-2xl leading-relaxed text-ink">
        <H2 id="food">Calories in food and drink</H2>
        <p className="mt-3">
          Each food in your journal shows a small label saying where its calories came from. Where there is an exact record,
          the label links to it.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-leaf">
          <li>
            <strong>UK food tables.</strong> Food search looks first in McCance and Widdowson&rsquo;s Composition of Foods,
            the UK&rsquo;s official food tables, which list about 2,850 everyday foods by their British names.
            <Cite ids={["cofid"]} /> Figures are per 100 g (per 100 ml for alcoholic drinks), and we scale them to the amount
            you enter. The source note on each food gives its code in the tables, such as 13-532 for baked beans in tomato sauce.
          </li>
          <li>
            <strong>USDA.</strong> Foods the UK tables don&rsquo;t cover come from FoodData Central from the United States
            Department of Agriculture, one of the largest public food databases.<Cite ids={["usda"]} /> British food names,
            such as &ldquo;semi-skimmed milk&rdquo;, are matched to their American names before searching.
          </li>
          <li>
            <strong>Product label.</strong> Barcode scans and shop brand search use Open Food Facts, which records the
            nutrition panel printed on the pack.<Cite ids={["off"]} /> If a label gives energy only in kilojoules, we divide by
            4.184 to get kilocalories. When a product isn&rsquo;t there, you can photograph its nutrition label: AI reads the
            figures, you check each one against the pack, and the food is saved to your own foods. The photo is not kept.
          </li>
          <li>
            <strong>Drinks list, meal plans and the eating out guide.</strong> These are worked out from the same UK food tables, published by
            Public Health England.<Cite ids={["cofid"]} /> For drinks, beer, cider and wine are taken as 100 g per 100 ml and spirits as
            95 g per 100 ml. Alcohol units are the volume in millilitres times the strength, divided by 1,000.
            <Cite ids={["units"]} />
          </li>
          <li>
            <strong>AI estimate.</strong> When you describe a meal or take a photo, an AI model (Claude, made by Anthropic)
            estimates the calories. You see the estimate and can change it before it is saved. These are the least precise
            figures in the journal, and for packaged food a barcode scan is better.
          </li>
          <li>
            <strong>Your entry.</strong> Figures you type in yourself, for example from a menu or a recipe.
          </li>
        </ul>
        <p className="mt-3">
          The eating out guide uses the UK tables&rsquo; takeaway and restaurant samples wherever they exist, and shows the
          portion weight for every dish, because takeaway portions vary. The meal plan and eating out working, with the UK
          food table code for every ingredient and dish, is published with the app&rsquo;s
          source code so it can be checked line by line.
        </p>

        <H2 id="target">Your daily calorie target</H2>
        <p className="mt-3">
          Your base target is worked out in three steps from your profile. The steps and exercise you record are then added
          to each day&rsquo;s target, as explained under <a href="#steps" className="text-leaf hover:underline">steps and exercise</a>.
        </p>
        <ol className="mt-3 list-decimal space-y-2 pl-6 marker:text-leaf">
          <li>
            <strong>Energy at rest</strong> (basal metabolic rate) uses the Mifflin-St Jeor equation, which a systematic
            review found the most accurate of the common equations for adults, including those living with obesity.
            <Cite ids={["mifflin", "frankenfield"]} />
            <span className="mt-2 block rounded-xl bg-leaf-soft px-4 py-3 text-sm">
              Women: 10 &times; weight (kg) + 6.25 &times; height (cm) &minus; 5 &times; age &minus; 161
              <br />
              Men: 10 &times; weight (kg) + 6.25 &times; height (cm) &minus; 5 &times; age + 5
            </span>
          </li>
          <li>
            <strong>Energy in a day of mostly sitting</strong> is that figure times 1.2. This allows for digestion, sitting,
            standing and light housework, but almost no walking, and follows the physical activity level approach of the FAO,
            WHO and UNU.<Cite ids={["fao"]} /> If you tell us your job is physically active (lifting, carrying or manual work,
            which steps do not capture), we use 1.375, the standard &ldquo;lightly active&rdquo; factor. We no longer ask you
            to pick an activity level: people often choose one that is too high, and it counted everyday walking twice once
            steps were added. Your activity is now counted from what you record.
          </li>
          <li>
            <strong>The daily gap</strong> for your chosen pace is worked out from 7,700 kcal for each kilogram of body fat.
            <Cite ids={["wishnofsky"]} /> For example, 0.5 kg a week is 0.5 &times; 7,700 &divide; 7 = 550 kcal a day. Weight
            loss naturally slows as you get lighter,<Cite ids={["hall"]} /> so the journal recalculates your target from your
            latest weight, and if you set a goal date it re-paces the plan each week.
          </li>
        </ol>
        <H2 id="protein">Your protein goal</H2>
        <p className="mt-3">
          Protein is set at 1.2 g per kilogram of body weight, kept between 60 g and 120 g a day, to help protect muscle and
          keep you full while you lose weight.<Cite ids={["leidy"]} />
        </p>

        <H2 id="safety">Safety limits</H2>
        <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-leaf">
          <li>
            The fastest pace the journal will plan is 1 kg a week, in line with NICE guidance on safe, steady weight loss.
            <Cite ids={["nice"]} />
          </li>
          <li>
            The target never goes below 1,200 kcal a day for women or 1,500 kcal for men without medical supervision. These
            are at or above the lowest levels in the US National Institutes of Health guidelines.<Cite ids={["nhlbi"]} />
          </li>
          <li>
            The journal will not suggest a goal weight below a BMI of 18.5, the lower limit of the healthy range.
            <Cite ids={["who"]} /> People from Black, Asian and some other ethnic backgrounds have health risks at a lower BMI,
            so their healthy range may be lower; their GP can advise.<Cite ids={["nice-bmi"]} />
          </li>
          <li>
            Suggested first goals are a loss of 5% or 10% of body weight, where much of the health benefit comes.
            <Cite ids={["nice"]} />
          </li>
        </ul>

        <H2 id="pregnancy">Pregnancy and breastfeeding</H2>
        <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-leaf">
          <li>
            If you tell the journal you are pregnant, it sets no weight-loss target, pace or goal date, because trying to
            lose weight is not advised in pregnancy. The food target is 2,000 kcal a day, the UK reference intake for
            women, rising by 200 kcal in the last 3 months.<Cite ids={["sacn-maternal", "nice-ng247"]} />
          </li>
          <li>
            If you are breastfeeding, the journal adds 330 kcal a day, the extra energy for feeding only breast milk. Weight
            loss is offered only from 6 weeks after the birth, at no more than 0.5 kg a week, and the target never goes
            below 1,800 kcal a day.<Cite ids={["sacn-maternal", "nhs-bf-diet"]} />
          </li>
          <li>
            The pregnancy and breastfeeding meal plans are counted from the same UK food tables as the other plans
            <Cite ids={["cofid"]} />, leave out foods the NHS advises avoiding in pregnancy, keep oily fish to 2 portions a
            week and use only pasteurised dairy.<Cite ids={["nhs-preg-foods", "nhs-preg-vitamins"]} />
          </li>
        </ul>

        <H2 id="bmi">BMI</H2>
        <p className="mt-3">
          Body mass index is your weight in kilograms divided by your height in metres squared. The journal uses the
          standard adult ranges: under 18.5 underweight, 18.5 to 24.9 healthy, 25 to 29.9 overweight and 30 or more
          living with obesity.<Cite ids={["who", "nhs-bmi"]} /> BMI is a quick screening measure. It does not tell fat from
          muscle, and in people from Black, Asian and some other ethnic backgrounds health risks start at a lower BMI, from
          23 and 27.5.<Cite ids={["nice-bmi"]} />
        </p>

        <H2 id="waist">Waist-to-height ratio</H2>
        <p className="mt-3">
          Your waist measurement divided by your height, both in the same unit. NICE advises keeping your waist to less than
          half your height. The journal shows the bands NICE uses for adults: 0.4 to 0.49 healthy, 0.5 to 0.59 increased
          health risk, and 0.6 or more high health risk.<Cite ids={["nice"]} /> It is not used in pregnancy, and NICE
          advises it alongside BMI for adults with a BMI under 35.
        </p>

        <H2 id="exercise">Exercise calories</H2>
        <p className="mt-3">
          Exercise calories use a different source from food. Each activity has a MET value (metabolic equivalent) from the
          Compendium of Physical Activities, the standard research list of the energy cost of activities.
          <Cite ids={["ainsworth", "herrmann"]} />
        </p>
        <p className="mt-3 rounded-xl bg-leaf-soft px-4 py-3 text-sm">
          Calories = MET &times; weight (kg) &times; hours. A 30 minute brisk walk ({walk} METs) for someone weighing 80 kg is{" "}
          {walk} &times; 80 &times; 0.5 = {Math.round(walk * 80 * 0.5)} kcal.
        </p>
        <p className="mt-3">
          MET figures include the energy your body would use at rest anyway, so they overstate the extra calories an activity
          burns. When logged exercise is added to your food target, we take away 1 MET, the energy your body uses at rest,
          so only the extra burn is added. A 30 minute brisk walk for someone weighing 80 kg adds ({walk} &minus; 1) &times;
          80 &times; 0.5 = {Math.round((walk - 1) * 80 * 0.5)} kcal. The exercise plans follow the UK Chief Medical
          Officers&rsquo; advice of 150 minutes of moderate activity a week plus strength work on two days.<Cite ids={["cmo"]} />{" "}
          The gentler programme adds the balance and flexibility work advised for older adults, and its moves follow the
          NHS strength, balance and flexibility exercises.<Cite ids={["nhs-older-activity", "nhs-strength"]} /> NICE advises
          building up activity step by step, and notes that after weight loss people may need 60 to 90 minutes of activity
          a day to avoid regaining weight.<Cite ids={["nice"]} />
        </p>
        <p className="mt-3">
          The 3-day dumbbell workout lasts {DUMBBELL_MINUTES} minutes: 35 minutes of lifting at the Compendium&rsquo;s value for
          vigorous free-weight training (6.0 METs, code 02050) and 10 minutes of warm-up and cool-down at the value for
          stretching (2.3 METs, code 02101), which averages {DUMBBELL_MET} METs.<Cite ids={["herrmann"]} /> For someone
          weighing 80 kg that is about {Math.round(DUMBBELL_MET * 80 * (DUMBBELL_MINUTES / 60))} kcal a session. The figure
          shown for each move is its share of the 35 minutes of lifting, sets and rests included.
        </p>

        <H2 id="steps">Steps, exercise and your food target</H2>
        <p className="mt-3">
          Because your base target allows for a day of mostly sitting, the activity you record is added to that day&rsquo;s
          food target: your steps, and the extra burn of any exercise you log (see above).
        </p>
        <p className="mt-3">
          Steps from your phone or typed in by you use the standard figure, the
          same way step counters work. Walking at about 100 steps a minute is moderate activity of about 3 METs,
          <Cite ids={["tudor-cadence"]} /> and calories = MET &times; weight (kg) &times; hours, so:
        </p>
        <p className="mt-3 rounded-xl bg-leaf-soft px-4 py-3 text-sm">
          Calories from steps = steps &divide; 100 &times; 3 &times; weight (kg) &divide; 60. For someone weighing 80 kg,
          1,000 steps is about {Math.round((1000 / 100) * 3 * 80 / 60)} kcal, and 7,000 steps is about{" "}
          {Math.round((7000 / 100) * 3 * 80 / 60)} kcal.
        </p>
        <p className="mt-3">
          Each walk or run is counted once. Steps taken during a walk or run you have logged (about 100 steps a minute
          walking and 160 running) are taken off your step count, because that exercise is already added. The safety limits
          above do not change: steps and exercise only ever add to a target that already respects the calorie floors, the
          1 kg a week limit and the BMI 18.5 limit.
        </p>
        <p className="mt-3 rounded-xl bg-leaf-soft px-4 py-3 text-sm">
          Example: a woman of 45, 165 cm and 80 kg, losing 0.5 kg a week, has a base target of 1,200 kcal (the safety
          minimum). With 7,000 steps her target that day is about {1200 + Math.round((7000 / 100) * 3 * 80 / 60 / 10) * 10}{" "}
          kcal. A 30 minute brisk walk logged on top adds about {Math.round((walk - 1) * 80 * 0.5 / 10) * 10} kcal more, and
          its 3,000 or so steps are not counted again.
        </p>
        <p className="mt-3">
          Like all exercise figures, step and exercise calories are estimates. The step figure includes the energy your body
          would use at rest anyway, so it is a little generous. Treat them as food you may eat if you are hungry, not as a reason to
          overeat. Leaving some uneaten helps you lose weight a little faster.
        </p>

        <H2 id="step-goal">Your daily step goal</H2>
        <p className="mt-3">
          The suggested goal is 7,000 steps a day, and you can change it. A large analysis of 15 studies found that the
          risk of early death fell as daily steps rose, levelling off at about 6,000 to 8,000 steps a day for adults aged
          60 and over and 8,000 to 10,000 for younger adults.<Cite ids={["paluch"]} /> 7,000 is a realistic first goal on
          the way, and any increase from where you are now helps. Steps also count towards the UK advice of 150 minutes of
          moderate activity a week.<Cite ids={["cmo"]} />
        </p>

        <H2 id="deficit">Your daily deficit: food, exercise and steps</H2>
        <p className="mt-3">
          Near the bottom of the Today page, the journal adds up your calorie deficit for the day, for information only. If
          you eat exactly your target for the day, including what your steps and exercise added, the total is your planned
          daily gap.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-leaf">
          <li>
            <strong>From food:</strong> the energy you use on a day of mostly sitting (from your target calculation above,
            before the planned gap) minus what you have eaten.
          </li>
          <li>
            <strong>From exercise:</strong> only the extra burn above rest, the same figure added to your food target.
          </li>
          <li>
            <strong>From steps:</strong> the same step calories as in your food target above (3 METs at about 100
            steps a minute, every step counted).<Cite ids={["tudor-cadence"]} /> Steps taken during a walk or run you
            have logged are left out here (about 100 steps a minute walking and 160 running), because that exercise is
            already counted in the line above.
          </li>
        </ul>
        <p className="mt-3">
          The weekly total adds up the days with food logged in the last seven days, and divides by 7,700 kcal to give a rough
          figure in kilograms of body fat.<Cite ids={["wishnofsky"]} /> A day with meals left out will look better than it
          really was.
        </p>

        <H2 id="water">Water and alcohol</H2>
        <p className="mt-3">
          The water goal is 8 glasses a day. UK guidance is 6 to 8 cups or glasses of fluid a day, more in hot weather or
          when you are active, with water as the main drink.<Cite ids={["eatwell", "nhs-water"]} /> The weekly check-in
          counts days with 6 glasses or more.
        </p>
        <p className="mt-3">
          Alcohol is counted in UK units: millilitres times the strength (% ABV), divided by 1,000. The journal compares your
          week with the UK Chief Medical Officers&rsquo; advice to drink no more than 14 units a week, spread over three or
          more days.<Cite ids={["units"]} />
        </p>

        <H2 id="fasting">Intermittent fasting</H2>
        <p className="mt-3">
          The fasting record only keeps track of the eating pattern you choose. It does not change your calorie target.
          Trials comparing fasting with ordinary daily calorie reduction find similar weight loss when total calories are
          the same,<Cite ids={["liu", "trepanowski"]} /> so the journal treats fasting as one way to eat less, not as extra
          weight loss. People with diabetes, who are pregnant or breastfeeding, or who have had an eating disorder should
          speak to their GP first.<Cite ids={["nice"]} />
        </p>

        <H2 id="checkin">Weekly check-in and GP report</H2>
        <p className="mt-3">
          The weekly check-in and the GP report add up what you have written in your journal: days logged, average calories
          and protein, exercise minutes, alcohol units and weight change. Nothing is diagnosed. Keeping a record like this
          is one of the habits most strongly linked with losing weight.<Cite ids={["burke"]} /> The figures are compared
          with the targets and guidance on this page, and the report lists its sources at the foot so your GP can check
          them.
        </p>

        <H2 id="coach">The coach and Learn articles</H2>
        <p className="mt-3">
          The coach is an AI (Claude, made by Anthropic). It answers using your own journal and the same guidance as this
          page and the Learn articles. It gives general information, not medical advice, and does not advise on medicines.
          Each Learn article lists its sources at the end, with links.
        </p>

        <H2 id="limits">How precise these figures are</H2>
        <p className="mt-3">
          All of these are good estimates, not exact measurements. The same food varies from brand to brand and from one
          batch to the next, and equations predict the average person, not you exactly: Mifflin-St Jeor is within about 10%
          for most adults.<Cite ids={["frankenfield"]} /> That is why the journal checks your plan against your real weight
          each week. If your weight is not changing as expected after a few weeks, your trend is the best guide.
        </p>
        <p className="mt-3">
          Spotted a figure that looks wrong? Tell us, using the contact details on this website, with the food and where you
          saw it, and we will check it against the source. You can also read more in <Link href="/learn/how-weight-loss-works" className="text-leaf underline-offset-4 hover:underline">How weight loss works</Link>.
        </p>

        <H2 id="references">References</H2>
        <ol className="mt-3 list-decimal space-y-2 pl-6 text-sm marker:text-muted">
          {REFS.map((r) => (
            <li key={r.id} id={`ref-${r.id}`} className="scroll-mt-20">
              {r.text}{" "}
              {r.href ? (
                <a href={r.href} target="_blank" rel="noopener noreferrer" className="break-all text-leaf underline-offset-2 hover:underline">
                  {r.href.replace(/^https:\/\//, "")}
                </a>
              ) : null}
            </li>
          ))}
        </ol>
      </div>
    </LearnChrome>
  );
}
