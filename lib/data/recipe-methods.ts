// How to make each dish in the journal's meal plans. The amounts, calories and
// nutrients are not written here: they come from the plans themselves
// (lib/plans.ts and lib/data/maternity-plans.ts), which are worked out from the
// UK food tables (CoFID 2021), so a recipe always matches its plan.
//
// `name` is the dish's name in a plan. `also` lists other plan dishes that are
// the same recipe with a bigger serving, such as the pregnancy and breastfeeding
// plans' versions. Every main dish in every plan must be named here once; the
// recipe library checks this when it loads.

export interface RecipeMethod {
  name: string;
  also?: string[];
  /** Minutes to make it, roughly, not counting oven time left alone. */
  minutes: number;
  steps: string[];
  /** An Indian dish, for the library's filter. Dishes in the Indian pregnancy plans count as Indian anyway. */
  indian?: boolean;
  /** Not suitable in pregnancy as written, and why (NHS food safety advice). */
  notInPregnancy?: string;
}

export const METHODS: RecipeMethod[] = [
  // ---- Breakfasts ----
  {
    name: "Porridge with banana",
    also: ["Porridge with banana and seeds"],
    minutes: 8,
    steps: [
      "Put the oats and milk in a pan and bring to a gentle simmer.",
      "Cook for 4 to 5 minutes, stirring often, until thick and creamy. Or microwave for 2 to 3 minutes, stirring halfway.",
      "Slice the banana on top, and sprinkle over the seeds if your serving has them.",
    ],
  },
  {
    name: "Porridge with soya milk and banana",
    minutes: 8,
    steps: [
      "Put the oats and soya milk in a pan and bring to a gentle simmer.",
      "Cook for 4 to 5 minutes, stirring often, until thick. Or microwave for 2 to 3 minutes, stirring halfway.",
      "Top with the sliced banana.",
    ],
  },
  {
    name: "Oats with milk, banana and almonds",
    minutes: 8,
    steps: [
      "Simmer the oats in the milk for 4 to 5 minutes, stirring, until thick. A pinch of cardamom is nice here.",
      "Chop the almonds.",
      "Top the oats with the sliced banana and almonds.",
    ],
  },
  {
    name: "Scrambled eggs on toast",
    also: ["Scrambled eggs on toast with tomatoes"],
    minutes: 10,
    steps: [
      "Beat the eggs with a pinch of salt and pepper.",
      "Melt the butter in a non-stick pan over a low heat, add the eggs and stir slowly until just set.",
      "Toast the bread. If your serving has tomatoes, halve them and grill for 3 to 4 minutes.",
      "Spoon the eggs onto the toast and serve.",
    ],
  },
  {
    name: "Greek yoghurt with berries and granola",
    also: ["Greek yoghurt with berries, granola and almonds"],
    minutes: 3,
    steps: [
      "Spoon the yoghurt into a bowl.",
      "Add the berries (frozen berries, thawed, work well) and scatter over the granola.",
      "Drizzle with the honey or add the almonds, as your serving lists.",
    ],
  },
  {
    name: "Soya yoghurt with berries, granola and seeds",
    minutes: 3,
    steps: [
      "Spoon the soya yoghurt into a bowl.",
      "Top with the berries, granola and seeds.",
    ],
  },
  {
    name: "Peanut butter and banana on toast",
    also: ["Peanut butter and banana on toast with milk"],
    minutes: 5,
    steps: [
      "Toast the bread.",
      "Spread thinly with the peanut butter. Weighing it the first time helps, as it is easy to use more than you think.",
      "Slice the banana on top. Have the glass of milk alongside if your serving includes it.",
    ],
  },
  {
    name: "Poached egg and avocado on toast",
    minutes: 10,
    steps: [
      "Bring a small pan of water to a gentle simmer. Crack in the egg and cook for 3 to 4 minutes.",
      "Meanwhile toast the bread and mash the avocado with a squeeze of lemon, salt and pepper.",
      "Spread the avocado on the toast and top with the egg.",
    ],
  },
  {
    name: "Boiled eggs with toast and avocado",
    minutes: 12,
    steps: [
      "Lower the eggs into boiling water and cook for 9 to 10 minutes until hard-boiled. Cool in cold water and peel.",
      "Toast the bread and mash the avocado with a squeeze of lemon, salt and pepper.",
      "Spread the avocado on the toast, slice the eggs on top, and have the satsuma alongside.",
    ],
  },
  {
    name: "Avocado and tomato on toast",
    minutes: 5,
    steps: [
      "Toast the bread.",
      "Mash the avocado with a squeeze of lemon, salt and pepper, and spread it on the toast.",
      "Top with sliced tomatoes and a little black pepper or chilli flakes.",
    ],
  },
  {
    name: "Bran flakes with milk and berries",
    also: ["Fortified bran flakes with milk, berries and banana"],
    minutes: 2,
    steps: [
      "Pour the bran flakes into a bowl. Choose a brand fortified with iron and vitamins.",
      "Add the milk, then the berries, and the banana if your serving has one.",
    ],
  },
  {
    name: "Bran flakes with soya milk and berries",
    minutes: 2,
    steps: [
      "Pour the bran flakes into a bowl.",
      "Add the soya milk (an unsweetened one with added calcium is best) and the berries.",
    ],
  },
  {
    name: "Overnight oats with chia and berries",
    minutes: 5,
    steps: [
      "The night before, stir the oats, chia seeds and soya milk together in a jar or bowl.",
      "Cover and leave in the fridge overnight.",
      "In the morning, stir and top with the berries. Add a splash more milk if it is too thick.",
    ],
  },
  {
    name: "Overnight oats with yoghurt and fruit",
    minutes: 5,
    steps: [
      "The night before, stir the oats into the milk and yoghurt in a jar or bowl.",
      "Cover and leave in the fridge overnight.",
      "In the morning, stir and top with the berries and seeds.",
    ],
  },
  {
    name: "Smoked salmon and cream cheese bagel",
    minutes: 5,
    notInPregnancy:
      "Smoked salmon is cold-smoked fish. In pregnancy the NHS advises eating it only when cooked until steaming hot, so this bagel is not suitable as written.",
    steps: [
      "Toast the bagel thin.",
      "Spread both halves with the cream cheese.",
      "Top with the smoked salmon, a squeeze of lemon and black pepper.",
    ],
  },
  {
    name: "Cottage cheese and tomato on toast",
    minutes: 5,
    steps: [
      "Toast the bread.",
      "Spread over the cottage cheese.",
      "Top with sliced tomato, black pepper and a few basil leaves or chives if you have them.",
    ],
  },
  {
    name: "Tofu scramble on toast",
    minutes: 12,
    steps: [
      "Pat the tofu dry and crumble it with your fingers.",
      "Heat the oil in a non-stick pan, add the tofu with a pinch of turmeric, salt and pepper, and fry for 5 minutes, stirring.",
      "Toast the bread and pile the scramble on top.",
    ],
  },
  {
    name: "Vegetable upma with yoghurt",
    minutes: 20,
    steps: [
      "Dry-roast the semolina in a pan for 3 to 4 minutes until it smells toasty, then tip it out.",
      "Heat the oil and fry mustard seeds, curry leaves, chopped onion and mixed vegetables for 5 minutes.",
      "Add about 250 ml hot water and a pinch of salt, bring to the boil, then stir in the semolina and cook for 2 to 3 minutes until thick.",
      "Scatter over the peanuts and serve with the yoghurt.",
    ],
  },
  {
    name: "Besan chilla with yoghurt",
    minutes: 15,
    steps: [
      "Whisk the gram flour with about 100 ml water, a pinch of salt, turmeric and chilli to make a pouring batter.",
      "Stir in the finely chopped onion and tomato.",
      "Brush a non-stick pan with the oil, pour in thin rounds of batter and cook for 2 minutes on each side until golden and cooked through.",
      "Serve with the yoghurt.",
    ],
  },
  {
    name: "Moong dal chilla with mint yoghurt",
    minutes: 20,
    steps: [
      "Soak the split mung dal in water for 3 to 4 hours or overnight, then drain.",
      "Blend with a little water, ginger, green chilli and salt to a smooth batter. Stir in the chopped onion and tomato.",
      "Brush a non-stick pan with the oil and cook thin pancakes for 2 to 3 minutes on each side until cooked through.",
      "Stir chopped mint into the yoghurt and serve alongside.",
    ],
  },
  {
    name: "Masala omelette with chapatis",
    minutes: 12,
    steps: [
      "Beat the eggs with the chopped onion, tomato, green chilli, coriander and a pinch of salt.",
      "Heat the oil in a frying pan, pour in the eggs and cook until set underneath, then fold or flip and cook until set through.",
      "Warm the chapatis and serve with the omelette and the orange.",
    ],
  },
  {
    name: "Paratha with yoghurt",
    minutes: 20,
    steps: [
      "Make a soft dough with wholemeal chapati flour and water, or use a ready-made paratha.",
      "Roll it out, brush very lightly with oil, fold and roll again to make the layers.",
      "Cook on a hot tawa or frying pan for 2 to 3 minutes on each side until golden.",
      "Serve with the yoghurt and have the apple alongside.",
    ],
  },
  {
    name: "Daliya with milk, almonds and dates",
    minutes: 20,
    steps: [
      "Dry-roast the broken wheat in a pan for 2 to 3 minutes.",
      "Add about 150 ml water and simmer for 8 to 10 minutes until soft.",
      "Pour in the milk and simmer for 5 more minutes, stirring, until creamy.",
      "Top with the chopped dates and almonds. The dates sweeten it, so no sugar is needed.",
    ],
  },

  // ---- Lunches ----
  {
    name: "Chicken salad wrap",
    also: ["Chicken salad wrap and an apple"],
    minutes: 10,
    steps: [
      "Slice the cooked chicken breast.",
      "Spread the wrap with the light mayonnaise and add plenty of salad: lettuce, tomato, cucumber, grated carrot.",
      "Add the chicken, roll up tightly and cut in half. Have the apple alongside if your serving includes it.",
    ],
  },
  {
    name: "Tuna and sweetcorn jacket potato",
    minutes: 10,
    steps: [
      "Prick the potato and microwave for 8 to 10 minutes, turning halfway, until soft. Or bake at 200°C (fan 180°C) for about an hour.",
      "Mix the drained tuna with the sweetcorn and light mayonnaise.",
      "Split the potato, fill with the tuna mix and serve with salad.",
    ],
  },
  {
    name: "Lentil and vegetable soup with a roll",
    also: ["Lentil soup with a roll and cheese"],
    minutes: 35,
    steps: [
      "For 4 servings: soften 1 chopped onion, 2 carrots and 2 celery sticks in a large pan with a splash of water for 5 minutes.",
      "Add 200 g dried red lentils, a 400 g tin of chopped tomatoes and 1.2 litres of vegetable stock.",
      "Simmer for 20 to 25 minutes until the lentils are soft. Blend if you like it smooth, and season.",
      "Serve one 400 g bowlful with the roll, and the cheese if your serving has it. The rest keeps in the fridge for 3 days or freezes well.",
    ],
  },
  {
    name: "Turkey salad sandwich and an apple",
    minutes: 5,
    steps: [
      "Spread the bread with the light mayonnaise.",
      "Fill with the sliced cooked turkey and plenty of salad.",
      "Cut in half and have the apple alongside.",
    ],
  },
  {
    name: "Chicken, rice and vegetable bowl",
    minutes: 20,
    steps: [
      "Cook the brown rice, or use a ready-cooked pouch.",
      "Slice the chicken breast and fry in the oil for 6 to 8 minutes until cooked through with no pink inside.",
      "Add the vegetables (peppers, broccoli, spinach or frozen mixed veg) for the last 3 minutes.",
      "Serve the chicken and vegetables over the rice with a splash of soy sauce or lemon.",
    ],
  },
  {
    name: "Egg and new potato salad",
    minutes: 20,
    steps: [
      "Boil the new potatoes for 15 to 20 minutes until tender. Boil the eggs for 9 to 10 minutes alongside.",
      "Cool the eggs in cold water, peel and quarter them. Halve the potatoes.",
      "Toss the potatoes and salad leaves with the light dressing, top with the eggs, and serve with the bread.",
    ],
  },
  {
    name: "Prawn and avocado salad with pitta",
    minutes: 10,
    notInPregnancy:
      "In pregnancy the NHS advises heating cold ready-to-eat prawns until steaming hot, so this cold salad is not suitable as written. Freshly cooked hot prawns are fine.",
    steps: [
      "Slice the avocado and toss with a squeeze of lemon.",
      "Arrange the salad leaves, avocado and prawns on a plate.",
      "Warm the pitta and serve alongside.",
    ],
  },
  {
    name: "Sardines on toast with salad",
    minutes: 8,
    steps: [
      "Toast the bread.",
      "Warm the sardines in their tomato sauce in a small pan or the microwave, and mash lightly.",
      "Pile onto the toast and serve with salad.",
    ],
  },
  {
    name: "Hummus and falafel wrap",
    minutes: 10,
    steps: [
      "Warm the falafel in the oven or air fryer as the pack says.",
      "Spread the wrap with the hummus and add plenty of salad.",
      "Add the falafel, roll up and cut in half. Have the apple alongside if your serving includes it.",
    ],
  },
  {
    name: "Cheese and beans jacket potato",
    minutes: 12,
    steps: [
      "Prick the potato and microwave for 8 to 10 minutes, turning halfway, until soft. Or bake at 200°C (fan 180°C) for about an hour.",
      "Heat the baked beans.",
      "Split the potato, pour over the beans and sprinkle with the grated cheddar.",
    ],
  },
  {
    name: "Baked beans jacket potato",
    minutes: 12,
    steps: [
      "Prick the potato and microwave for 8 to 10 minutes, turning halfway, until soft. Or bake at 200°C (fan 180°C) for about an hour.",
      "Heat the baked beans.",
      "Split the potato, pour over the beans and serve with salad.",
    ],
  },
  {
    name: "Egg mayonnaise sandwich",
    also: ["Egg mayonnaise sandwich and a pear"],
    minutes: 15,
    steps: [
      "Boil the eggs for 9 to 10 minutes until hard-boiled, then cool in cold water and peel.",
      "Mash the eggs with the light mayonnaise and a little black pepper.",
      "Spread onto the bread, add the cress and make the sandwich. Have the pear alongside if your serving includes it.",
    ],
  },
  {
    name: "Chickpea and sweetcorn sandwich",
    minutes: 8,
    steps: [
      "Drain and rinse the chickpeas, then mash roughly with a fork.",
      "Stir in the vegan mayonnaise, sweetcorn, a squeeze of lemon and black pepper.",
      "Spread onto the bread and make the sandwich.",
    ],
  },
  {
    name: "Halloumi and couscous salad",
    minutes: 20,
    steps: [
      "Roast chopped peppers, courgette and red onion at 200°C (fan 180°C) for 20 minutes, or use leftover roasted vegetables.",
      "Pour boiling water over the couscous to just cover, cover and leave for 5 minutes, then fluff with a fork.",
      "Slice the halloumi and dry-fry in a non-stick pan for 2 minutes on each side until golden and hot.",
      "Mix the couscous with the vegetables and lemon juice, and top with the halloumi.",
    ],
  },
  {
    name: "Greek salad with pitta",
    also: ["Greek salad with pitta and hummus"],
    minutes: 8,
    steps: [
      "Chop the tomato and cucumber and put in a bowl with the olives.",
      "Crumble over the feta and drizzle with the olive oil and a pinch of dried oregano.",
      "Warm the pitta and serve alongside, with the hummus if your serving has it.",
    ],
  },
  {
    name: "Vegetable omelette with salad",
    minutes: 12,
    steps: [
      "Fry chopped vegetables (peppers, mushrooms, spinach, onion) in the oil for 3 to 4 minutes.",
      "Beat the eggs, pour over the vegetables and cook until almost set. Sprinkle over the cheese.",
      "Fold and cook until set through. Serve with salad and the bread.",
    ],
  },
  {
    name: "Chickpea, spinach and egg salad with bread",
    minutes: 15,
    steps: [
      "Boil the egg for 9 to 10 minutes until hard-boiled, then cool and peel.",
      "Drain and rinse the chickpeas and toss with the spinach, olive oil, a squeeze of lemon and black pepper.",
      "Quarter the egg on top and serve with the bread.",
    ],
  },
  {
    name: "Tofu, rice and vegetable bowl",
    minutes: 20,
    steps: [
      "Cook the brown rice, or use a ready-cooked pouch.",
      "Pat the tofu dry, cut into cubes and fry in the oil for 8 to 10 minutes until golden.",
      "Add the vegetables for the last 3 minutes with a splash of soy sauce.",
      "Serve over the rice.",
    ],
  },
  {
    name: "Quinoa and black bean salad",
    minutes: 20,
    steps: [
      "Rinse the quinoa and simmer in twice its volume of water for 12 to 15 minutes until tender, then drain and cool.",
      "Drain and rinse the black beans. Chop the peppers.",
      "Mix everything with the sweetcorn, oil, lime juice and a pinch of salt and chilli.",
    ],
  },
  {
    name: "Peanut noodle salad",
    minutes: 15,
    steps: [
      "Soak or cook the rice noodles as the pack says, then rinse in cold water. Cook the edamame for 3 minutes.",
      "Whisk the peanut butter with the soy sauce, a squeeze of lime and a little warm water to make a dressing.",
      "Toss the noodles, edamame and shredded vegetables in the dressing.",
    ],
  },
  {
    name: "Masoor dal with chapatis and raita",
    minutes: 30,
    steps: [
      "For 4 servings: rinse 200 g red lentils and simmer in 800 ml water with turmeric and salt for 15 to 20 minutes until soft.",
      "In a small pan, fry cumin seeds, garlic and a chopped onion in 1 tbsp oil until golden, add a chopped tomato and cook for 3 minutes.",
      "Stir this into the dal and simmer for 2 minutes. Serve a 250 g bowlful with warm chapatis, salad and raita.",
    ],
  },
  {
    name: "Rajma with rice",
    also: ["Rajma with rice and salad"],
    minutes: 35,
    steps: [
      "For 4 servings: fry 1 chopped onion, garlic and ginger in 1 tbsp oil until golden.",
      "Add 1 tsp each of cumin, coriander and garam masala and a 400 g tin of chopped tomatoes, and cook for 5 minutes.",
      "Add 2 drained 400 g tins of kidney beans and 200 ml water, and simmer for 15 minutes until thick.",
      "Serve a 250 g portion with the rice, and the raita, yoghurt or salad your serving lists.",
    ],
  },
  {
    name: "Chana masala with chapatis",
    minutes: 30,
    steps: [
      "For 4 servings: fry 1 chopped onion, garlic and ginger in 1 tbsp oil until golden.",
      "Add 1 tsp each of cumin, coriander and garam masala, a pinch of chilli, and a 400 g tin of chopped tomatoes. Cook for 5 minutes.",
      "Add 2 drained 400 g tins of chickpeas and 150 ml water, and simmer for 15 minutes.",
      "Serve a 250 g portion with warm chapatis, salad and yoghurt.",
    ],
  },
  {
    name: "Vegetable khichdi with raita",
    minutes: 30,
    steps: [
      "For 3 servings: rinse 100 g rice and 100 g split moong dal together.",
      "Fry cumin seeds in 1 tbsp ghee or oil, add chopped mixed vegetables and turmeric, and stir for 2 minutes.",
      "Add the rice, dal, salt and about 900 ml water. Simmer, covered, for 20 minutes until soft and porridge-like.",
      "Serve a 300 g bowlful with the raita and salad.",
    ],
  },
  {
    name: "Mattar paneer with chapatis",
    minutes: 25,
    steps: [
      "Cut the paneer into cubes.",
      "Fry chopped onion, garlic and ginger in the oil until soft, add chopped tomato, turmeric, cumin and garam masala, and cook for 5 minutes.",
      "Add the peas, paneer and a splash of water, and simmer for 5 to 8 minutes until the paneer is hot through.",
      "Serve with warm chapatis.",
    ],
  },
  {
    name: "Chicken curry with rice",
    minutes: 35,
    steps: [
      "Cut the chicken into pieces.",
      "Fry chopped onion, garlic and ginger in the oil until golden. Add chopped tomato and 1 tsp each of cumin, coriander and garam masala, and cook for 5 minutes.",
      "Add the chicken and a splash of water, cover and simmer for 15 to 20 minutes until cooked through with no pink inside.",
      "Serve with the rice and salad.",
    ],
  },
  {
    name: "Egg curry with chapatis",
    minutes: 30,
    steps: [
      "Boil the eggs for 10 minutes until hard-boiled, then cool, peel and score them lightly.",
      "Fry chopped onion, garlic and ginger in a little oil until golden. Add chopped tomato, turmeric, chilli and garam masala, and cook for 5 minutes.",
      "Add the eggs and a splash of water and simmer for 5 minutes.",
      "Serve with warm chapatis and salad.",
    ],
  },
  {
    name: "Aloo gobi with dal and chapatis",
    minutes: 35,
    steps: [
      "Cut potatoes and cauliflower into small pieces.",
      "Fry cumin seeds in a little oil, add chopped onion, then the vegetables, turmeric, cumin and coriander. Stir well.",
      "Add a splash of water, cover and cook on a low heat for 15 to 20 minutes until tender.",
      "Serve with the masoor dal (see the dal recipe), warm chapatis and raita.",
    ],
  },

  // ---- Dinners ----
  {
    name: "Salmon with new potatoes and greens",
    also: ["Baked salmon with new potatoes and greens"],
    minutes: 25,
    steps: [
      "Heat the oven to 200°C (fan 180°C). Boil the new potatoes for 15 to 20 minutes until tender.",
      "Bake the salmon on a lined tray for 12 to 15 minutes until it flakes easily and is cooked through.",
      "Steam or boil the broccoli and green beans for 4 to 5 minutes.",
      "Serve together with a wedge of lemon, and the butter on the potatoes if your serving has it.",
    ],
  },
  {
    name: "Chicken stir fry with noodles",
    minutes: 20,
    steps: [
      "Cook the noodles as the pack says, then drain.",
      "Slice the chicken thinly and stir fry in the oil over a high heat for 5 to 6 minutes until cooked through.",
      "Add the stir fry vegetables and cook for 3 minutes, then add the noodles with soy sauce, garlic and ginger, and toss for 1 minute.",
    ],
  },
  {
    name: "Turkey chilli with rice",
    minutes: 30,
    steps: [
      "Brown the turkey mince in a non-stick pan with a chopped onion and pepper for 5 minutes.",
      "Add garlic, 1 tsp each of chilli powder and cumin, kidney beans and chopped tomatoes.",
      "Simmer for 15 to 20 minutes until thick and the mince is cooked through.",
      "Serve with the rice.",
    ],
  },
  {
    name: "Baked cod with sweet potato mash and peas",
    minutes: 25,
    steps: [
      "Heat the oven to 200°C (fan 180°C). Peel and chop the sweet potato and boil for 12 to 15 minutes until soft.",
      "Bake the cod on a lined tray with lemon and black pepper for 12 to 15 minutes until it flakes easily.",
      "Cook the peas. Mash the sweet potato with the butter.",
      "Serve the cod on the mash with the peas.",
    ],
  },
  {
    name: "Spaghetti bolognese",
    minutes: 30,
    steps: [
      "Brown the beef mince in a non-stick pan with a chopped onion, carrot and garlic for 5 minutes.",
      "Add chopped tomatoes, a little tomato purée and dried herbs, and simmer for 15 to 20 minutes until the mince is cooked through.",
      "Cook the spaghetti as the pack says.",
      "Serve the sauce over the spaghetti with the parmesan, and a side salad if your serving has one.",
    ],
  },
  {
    name: "Chicken tikka with rice and salad",
    minutes: 30,
    indian: true,
    steps: [
      "Mix plain yoghurt with garlic, ginger, lemon juice and 1 tsp each of tikka spice or garam masala, cumin and paprika.",
      "Cut the chicken into chunks, coat in the yoghurt and leave for at least 30 minutes, or overnight in the fridge.",
      "Grill or bake at 220°C (fan 200°C) for 15 to 20 minutes, turning once, until charred at the edges and cooked through.",
      "Serve with the rice and salad.",
    ],
  },
  {
    name: "Roast chicken dinner",
    minutes: 60,
    steps: [
      "Heat the oven to 200°C (fan 180°C). Parboil the potatoes for 8 minutes, drain, then roast on a tray with a little oil for 40 to 45 minutes.",
      "Roast the chicken breast for 25 to 30 minutes until the juices run clear with no pink inside.",
      "Boil or steam the vegetables, and make up the gravy.",
      "Serve the chicken, without the skin, with the potatoes, vegetables and gravy.",
    ],
  },
  {
    name: "Chickpea and spinach curry with rice",
    minutes: 25,
    indian: true,
    steps: [
      "Fry a chopped onion, garlic and ginger in the oil until soft.",
      "Add 1 tsp each of cumin, coriander and garam masala, then chopped tomatoes and the chickpeas. Simmer for 10 minutes.",
      "Stir in the spinach until it wilts.",
      "Serve with the rice.",
    ],
  },
  {
    name: "Tofu stir fry with noodles",
    minutes: 20,
    steps: [
      "Cook the noodles as the pack says, then drain.",
      "Pat the tofu dry, cut into cubes and fry in the oil for 8 to 10 minutes until golden.",
      "Add the stir fry vegetables for 3 minutes, then the noodles with soy sauce, garlic and ginger, and toss for 1 minute.",
    ],
  },
  {
    name: "Three bean chilli with rice",
    also: ["Three bean chilli with rice and yoghurt"],
    minutes: 30,
    steps: [
      "Soften a chopped onion and the peppers in a pan with a splash of water for 5 minutes.",
      "Add garlic, 1 tsp each of chilli powder and cumin, the drained beans and chopped tomatoes.",
      "Simmer for 15 to 20 minutes until thick.",
      "Serve with the rice, and the yoghurt on top if your serving has it.",
    ],
  },
  {
    name: "Meat-free bolognese",
    minutes: 25,
    steps: [
      "Soften a chopped onion, carrot and garlic in a pan with a splash of water for 5 minutes.",
      "Add the meat-free mince, chopped tomatoes and dried herbs, and simmer for 15 minutes.",
      "Cook the spaghetti as the pack says.",
      "Serve the sauce over the spaghetti with the hard cheese. Choose a vegetarian hard cheese, as parmesan is made with animal rennet.",
    ],
  },
  {
    name: "Lentil bolognese",
    minutes: 25,
    steps: [
      "Soften a chopped onion, carrot and garlic in the oil for 5 minutes.",
      "Add the cooked lentils, chopped tomatoes and dried herbs, and simmer for 15 minutes.",
      "Cook the spaghetti as the pack says and serve with the sauce.",
    ],
  },
  {
    name: "Vegetable lasagne with salad",
    minutes: 70,
    steps: [
      "For 4 servings: cook 2 chopped courgettes, 2 peppers and an onion with 2 tins of chopped tomatoes for 15 minutes.",
      "Make a white sauce from 30 g butter, 30 g flour and 500 ml semi-skimmed milk, stirring until thick.",
      "Layer the vegetable sauce, 9 to 10 lasagne sheets and white sauce in a dish, finishing with white sauce and 40 g grated cheese.",
      "Bake at 190°C (fan 170°C) for 35 to 40 minutes. Serve a 400 g portion with salad, and the bread if your serving has it.",
    ],
  },
  {
    name: "Paneer tikka with rice and salad",
    minutes: 30,
    indian: true,
    steps: [
      "Mix plain yoghurt with garlic, ginger, lemon juice and 1 tsp each of tikka spice or garam masala, cumin and paprika.",
      "Cut the paneer into cubes, coat in the yoghurt and leave for 20 minutes.",
      "Thread onto skewers with peppers and onion, and grill for 10 to 12 minutes, turning, until charred at the edges.",
      "Serve with the rice and salad.",
    ],
  },
  {
    name: "Roasted vegetable and feta pasta",
    minutes: 30,
    steps: [
      "Heat the oven to 200°C (fan 180°C). Roast chopped peppers, courgette, red onion and cherry tomatoes with the olive oil for 25 minutes.",
      "Cook the pasta as the pack says.",
      "Toss the pasta with the vegetables and crumble over the feta.",
    ],
  },
  {
    name: "Butter bean and vegetable stew with bread",
    minutes: 30,
    steps: [
      "Fry a chopped onion, carrot and celery in the oil for 5 minutes.",
      "Add garlic, smoked paprika, chopped tomatoes and a little vegetable stock.",
      "Add the drained butter beans and any other vegetables, and simmer for 15 to 20 minutes.",
      "Serve with the bread.",
    ],
  },
  {
    name: "Tofu tikka with rice and salad",
    minutes: 30,
    indian: true,
    steps: [
      "Mix the soya yoghurt with garlic, ginger, lemon juice and 1 tsp each of tikka spice or garam masala, cumin and paprika.",
      "Pat the tofu dry, cut into cubes and coat in the yoghurt. Leave for 20 minutes.",
      "Bake at 220°C (fan 200°C) on a tray brushed with the oil for 20 minutes, turning once.",
      "Serve with the rice and salad.",
    ],
  },
  {
    name: "Roasted vegetable and white bean pasta",
    minutes: 30,
    steps: [
      "Heat the oven to 200°C (fan 180°C). Roast chopped peppers, courgette and red onion with the olive oil for 25 minutes.",
      "Cook the pasta as the pack says. Add the drained cannellini beans to the vegetables for the last 5 minutes.",
      "Toss everything together with black pepper and a squeeze of lemon.",
    ],
  },
  {
    name: "Cheese and vegetable omelette with potatoes",
    minutes: 25,
    steps: [
      "Boil the new potatoes for 15 to 20 minutes until tender.",
      "Fry chopped vegetables in the oil for 3 to 4 minutes, pour over the beaten eggs and cook until almost set.",
      "Sprinkle over the cheddar, fold and cook until set through. Serve with the potatoes.",
    ],
  },
  {
    name: "Chicken curry with chapatis and spinach",
    minutes: 35,
    steps: [
      "Make the chicken curry: fry onion, garlic and ginger in the oil, add tomato and spices, then the chicken, and simmer for 15 to 20 minutes until cooked through.",
      "For the spinach bhaji, fry a little garlic and cumin seeds, add the spinach and stir until wilted.",
      "Serve with warm chapatis.",
    ],
  },
  {
    name: "Fish curry with rice and spinach",
    minutes: 30,
    steps: [
      "Fry chopped onion, garlic and ginger until soft. Add tomato, turmeric, chilli and coriander, and cook for 5 minutes.",
      "Add a splash of water, then chunks of white fish such as cod or haddock. Simmer gently for 6 to 8 minutes until the fish flakes.",
      "Wilt the spinach with a little garlic and cumin.",
      "Serve with the rice.",
    ],
  },
  {
    name: "Keema mattar with chapatis",
    minutes: 35,
    steps: [
      "Fry a chopped onion, garlic and ginger until golden.",
      "Add the lamb mince and brown well, breaking it up. Pour off any fat.",
      "Add chopped tomato, garam masala, cumin and chilli, then the peas, and simmer for 15 minutes until the mince is cooked through.",
      "Serve with warm chapatis and raita.",
    ],
  },
  {
    name: "Tandoori chicken with rice and raita",
    minutes: 35,
    steps: [
      "Mix plain yoghurt with garlic, ginger, lemon juice, paprika, cumin and garam masala.",
      "Slash the chicken, coat in the yoghurt and leave for at least 30 minutes.",
      "Bake at 220°C (fan 200°C) for 20 to 25 minutes until charred at the edges and cooked through with no pink inside.",
      "Serve with the rice, salad and raita.",
    ],
  },
  {
    name: "Chicken biryani with raita",
    minutes: 50,
    steps: [
      "For 4 servings: marinate 400 g diced chicken in yoghurt, garlic, ginger and biryani spices for 30 minutes.",
      "Fry a sliced onion in 1 tbsp oil until golden, add the chicken and cook for 10 minutes.",
      "Add 250 g rinsed basmati rice and 500 ml water with a pinch of saffron or turmeric, cover tightly and cook on a very low heat for 20 minutes.",
      "Check the chicken is cooked through and serve a 300 g portion with raita and salad.",
    ],
  },
  {
    name: "Chana and spinach dal with rice",
    minutes: 40,
    steps: [
      "For 4 servings: rinse 200 g chana dal and simmer in 900 ml water with turmeric for 30 to 35 minutes until soft.",
      "Fry cumin seeds, garlic and a chopped onion in 1 tbsp oil, add a chopped tomato and cook for 3 minutes.",
      "Stir this and a big handful of spinach into the dal until wilted.",
      "Serve a 200 g portion with the rice and salad.",
    ],
  },
  {
    name: "Palak paneer with chapatis",
    minutes: 25,
    steps: [
      "Wilt the spinach in a pan, then blend to a purée.",
      "Fry chopped onion, garlic and ginger in the oil, add chopped tomato, cumin and garam masala, and cook for 5 minutes.",
      "Stir in the spinach and the cubed paneer, and simmer for 5 minutes until the paneer is hot through.",
      "Serve with warm chapatis.",
    ],
  },
  {
    name: "Vegetable pulao with dal and raita",
    minutes: 30,
    steps: [
      "For 3 servings: fry cumin seeds, a bay leaf and a sliced onion in 1 tbsp oil until soft.",
      "Add 150 g rinsed basmati rice and 200 g mixed vegetables, stir, then add 300 ml water and salt.",
      "Cover and cook on a low heat for 15 minutes until the water is absorbed.",
      "Serve a 300 g portion with the masoor dal (see the dal recipe) and raita.",
    ],
  },
  {
    name: "Sambar with rice and yoghurt",
    minutes: 40,
    steps: [
      "For 4 servings: simmer 150 g toor dal in 800 ml water with turmeric for 25 minutes until soft.",
      "Add chopped vegetables (carrot, aubergine, drumstick or okra), sambar powder, tamarind and salt, and simmer for 10 minutes.",
      "Fry mustard seeds and curry leaves in 1 tsp oil and pour over the top.",
      "Serve a 300 g bowlful with the rice, spinach bhaji and yoghurt.",
    ],
  },
  {
    name: "Mixed vegetable curry with paneer and chapatis",
    minutes: 30,
    steps: [
      "Fry chopped onion, garlic and ginger until soft. Add tomato, turmeric, cumin and garam masala.",
      "Add chopped mixed vegetables and a splash of water, cover and cook for 12 to 15 minutes.",
      "Add the cubed paneer for the last 5 minutes until hot through.",
      "Serve with warm chapatis.",
    ],
  },
  {
    name: "Moong dal with bhindi and chapatis",
    minutes: 35,
    steps: [
      "Simmer the moong and masoor dal in water with turmeric for 20 minutes until soft, then add a fried onion, garlic and cumin tadka.",
      "For the bhindi, slice the okra, dry it well, and stir fry with a little oil, onion and spices for 10 minutes until tender.",
      "Serve with warm chapatis.",
    ],
  },
];
