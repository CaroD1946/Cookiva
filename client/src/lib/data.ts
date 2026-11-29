import { worldRecipes } from './worldRecipes';
import { catalogRecipes } from './catalogLoader';

export type Ingredient = {
  name: string;
  amount: number;
  unit: string;
};

export type Step = {
  instruction: string;
  duration: number;
  image: string;
  tip?: string;
};

export type Nutrition = {
  calories: number;
  protein: string;
  carbs: string;
  fat: string;
};

export type Recipe = {
  slug: string;
  name: string;
  description: string;
  category: string;
  cuisine: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  time: number; // total time in minutes
  prepTime?: number;
  cookTime?: number;
  rating: number;
  servings: number;
  image: string;
  tags: string[];
  ingredients: Ingredient[];
  steps: Step[];
  nutrition?: Nutrition;
  chefTip?: string;
  vi?: {
    name?: string;
    description?: string;
    chefTip?: string;
    ingredients?: Ingredient[];
    steps?: Step[];
  };
};

const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`;

const coreRecipes: Recipe[] = [
  {
    slug: 'pho-bo',
    name: 'Phở Bò',
    description: 'A fragrant Vietnamese beef noodle soup with star anise, cinnamon, charred aromatics and tender brisket.',
    category: 'Main',
    cuisine: 'Vietnamese',
    difficulty: 'Medium',
    time: 150,
    prepTime: 20,
    cookTime: 130,
    rating: 4.9,
    servings: 4,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg',
    tags: ['comfort', 'high-protein'],
    chefTip: 'Charring the ginger and onions until blackened is what imparts the distinct mahogany depth and smoky perfume to genuine northern Vietnamese broth.',
    nutrition: { calories: 520, protein: '42g', carbs: '58g', fat: '14g' },
    ingredients: [
      { name: 'Beef bones', amount: 1200, unit: 'g' },
      { name: 'Beef brisket', amount: 500, unit: 'g' },
      { name: 'Rice noodles', amount: 400, unit: 'g' },
      { name: 'Onion', amount: 2, unit: 'pcs' },
      { name: 'Star anise', amount: 4, unit: 'pcs' },
      { name: 'Cinnamon', amount: 1, unit: 'stick' },
      { name: 'Ginger', amount: 60, unit: 'g' },
      { name: 'Fresh herbs', amount: 1, unit: 'bunch' },
    ],
    steps: [
      { instruction: 'Blanch beef bones and brisket in boiling water with a pinch of salt for 5 minutes to draw out impurities, then drain and rinse thoroughly under cold running water.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Rinsing blanched bones guarantees a crystal-clear broth.' },
      { instruction: 'Char whole unpeeled onions and sliced ginger over open flame or a dry skillet until blackened in spots. Scrape off the burnt outer skins under warm water, smash the ginger lightly, and halve the onions.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Scraping off the black char keeps bitterness out while retaining smoky sweetness.' },
      { instruction: 'Dry-toast star anise and cinnamon stick for 2 minutes until fragrant, then place them in a spice pouch. Add the rinsed bones, brisket, charred ginger & onions, and spice pouch to a large pot; cover with 3.5L water and simmer gently, skimming foam. Remove brisket after 65 minutes (chill in cold water so it stays moist), and simmer bones 45 more minutes. Season broth with fish sauce, salt, and rock sugar.', duration: 110, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Keep at a gentle simmer (never a rolling boil) so the broth stays clear.' },
      { instruction: 'Blanch rice noodles in boiling water for 20–30 seconds until tender yet bouncy, drain well, and divide into warmed bowls. Slice the chilled brisket thinly across the grain.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Chilled brisket slices cleanly without shredding.' },
      { instruction: 'Arrange brisket slices, sliced scallions, and chopped herbs over the noodles, then ladle piping-hot spiced broth over the top.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Serve with Thai basil, culantro, lime wedges, and fresh chili.' },
    ],
    vi: {
      name: 'Phở Bò',
      description: 'Món phở bò truyền thống thơm lừng hương hoa hồi, quế, thảo mộc nướng và gầu bò mềm ngọt đậm đà.',
      chefTip: 'Nướng xém gừng và hành tây trên lửa trực tiếp rồi cạo bỏ lớp cháy đen trước khi thả vào nồi là bí quyết tạo nên màu nước dùng hổ phách trong vắt và mùi thơm khói chuẩn phở Bắc.',
      ingredients: [
        { name: 'Xương bò', amount: 1200, unit: 'g' },
        { name: 'Gầu bò', amount: 500, unit: 'g' },
        { name: 'Bánh phở', amount: 400, unit: 'g' },
        { name: 'Hành tây', amount: 2, unit: 'củ' },
        { name: 'Hoa hồi', amount: 4, unit: 'cái' },
        { name: 'Thanh quế', amount: 1, unit: 'thanh' },
        { name: 'Gừng tươi', amount: 60, unit: 'g' },
        { name: 'Rau thơm tươi', amount: 1, unit: 'mớ' },
      ],
      steps: [
        { instruction: 'Chần sơ xương bò và thịt gầu bò trong nồi nước sôi có chút muối khoảng 5 phút cho ra hết tạp chất, sau đó vớt ra rửa thật sạch dưới vòi nước lạnh.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Rửa sạch xương sau khi chần giúp nồi nước dùng trong vắt không bị hôi.' },
        { instruction: 'Nướng xém hành tây nguyên củ và gừng trên lửa trực tiếp hoặc chảo gang khô đến khi cháy xém vỏ. Cạo sạch lớp vỏ đen cháy bên ngoài dưới nước ấm, đập dập gừng và bổ đôi hành tây để thả vào nồi hầm.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Cạo sạch lớp cháy đen giúp nước dùng thơm mùi nướng mà không bị đắng hay đục.' },
        { instruction: 'Rang thơm hoa hồi và thanh quế trên chảo khô 2 phút rồi bọc vào túi vải lọc. Cho xương bò, gầu bò, hành tây & gừng nướng đã sơ chế cùng túi gia vị vào nồi đổ ngập 3.5 lít nước. Ninh lửa liu riu và hớt bọt đều; sau 65 phút vớt gầu bò ra ngâm nước lạnh cho khỏi thâm, ninh tiếp xương 45 phút rồi nêm nước mắm ngon, muối và đường phèn.', duration: 110, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Chỉ để lửa sôi lăn tăn, tuyệt đối không để sôi bùng để nước dùng luôn trong.' },
        { instruction: 'Trần bánh phở qua nước sôi 20–30 giây cho mềm tơi rồi vớt ráo chia vào tô ấm. Gầu bò đã nguội đem thái lát mỏng ngang thớ.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Thịt gầu nguội săn lại sẽ rất dễ thái lát mỏng đều.' },
        { instruction: 'Xếp thịt gầu bò, hành hoa chẻ và rau thơm lên mặt bánh phở, chan nước dùng đang sôi nóng hổi ngập tô.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg/960px-Vietnamese_Beef_Noodle_Soup_at_Ming_Viet_Vietnamese_Cuisine_in_Central.jpg', tip: 'Ăn nóng kèm húng quế, ngò gai, chanh tươi và ớt lát.' },
      ],
    },
  },
  {
    slug: 'banh-mi',
    name: 'Bánh Mì',
    description: 'Crisp light baguette loaded with savory roast pork, tangy quick pickles, crunchy cucumber and creamy chili mayo.',
    category: 'Quick',
    cuisine: 'Vietnamese',
    difficulty: 'Easy',
    time: 20,
    prepTime: 12,
    cookTime: 8,
    rating: 4.8,
    servings: 2,
    image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg',
    tags: ['quick', 'street-food'],
    chefTip: 'To get bakery-level crispness at home, lightly mist your baguette crust with water before reheating for 3 minutes in a 200°C oven.',
    nutrition: { calories: 480, protein: '28g', carbs: '52g', fat: '18g' },
    ingredients: [
      { name: 'Baguette', amount: 2, unit: 'pcs' },
      { name: 'Roast pork', amount: 180, unit: 'g' },
      { name: 'Carrot', amount: 1, unit: 'pc' },
      { name: 'Daikon', amount: 120, unit: 'g' },
      { name: 'Cucumber', amount: 1, unit: 'pc' },
      { name: 'Cilantro', amount: 1, unit: 'handful' },
    ],
    steps: [
      { instruction: 'Julienne carrot and daikon, then toss with rice vinegar, sugar, and fine sea salt for a crunchy quick pickle.', duration: 10, image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg', tip: 'Drain excess brine before stuffing.' },
      { instruction: 'Toast fresh baguettes until shatteringly crisp on the outside yet airy and pillowy inside.', duration: 5, image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg', tip: 'Slice lengthwise without cutting completely through.' },
      { instruction: 'Spread savory liver pâté or chili mayo, layer warmed roast pork, quick pickles, fresh cucumber spears, and cilantro sprigs.', duration: 5, image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg', tip: 'A splash of Maggi seasoning right before closing elevates the flavor.' },
    ],
    vi: {
      name: 'Bánh Mì Kẹp Thịt',
      description: 'Bánh mì vỏ giòn xốp nhân thịt heo quay đậm đà, đồ chua giòn giòn, dưa leo tươi mát và sốt bơ béo ngậy thơm cay.',
      chefTip: 'Để có lớp vỏ bánh mì giòn tan như ngoài tiệm, hãy xịt một làn sương nước mỏng lên vỏ rồi nướng lại trong lò 200°C khoảng 3 phút.',
      ingredients: [
        { name: 'Bánh mì', amount: 2, unit: 'chiếc' },
        { name: 'Thịt heo quay', amount: 180, unit: 'g' },
        { name: 'Cà rốt', amount: 1, unit: 'củ' },
        { name: 'Củ cải trắng', amount: 120, unit: 'g' },
        { name: 'Dưa leo', amount: 1, unit: 'trái' },
        { name: 'Ngò rí', amount: 1, unit: 'nắm' },
      ],
      steps: [
        { instruction: 'Bào sợi cà rốt và củ cải trắng, bóp với giấm gạo, đường và chút muối biển để làm đồ chua giòn ngọt.', duration: 10, image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg', tip: 'Vắt nhẹ cho ráo nước chua trước khi kẹp vào bánh.' },
        { instruction: 'Nướng bánh mì đến khi vỏ ngoài vàng giòn rụm nhưng ruột bên trong vẫn mềm xốp.', duration: 5, image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg', tip: 'Rạch dọc thân bánh mà không cắt rời hẳn hai nửa.' },
        { instruction: 'Phết pate thơm bùi hoặc bơ trứng, xếp thịt heo quay, đồ chua, dưa leo thái lát và ngò rí tươi.', duration: 5, image: 'https://www.themealdb.com/images/media/meals/sonirb1763782831.jpg', tip: 'Rưới thêm vài giọt nước tương Maggi trước khi kẹp chặt bánh.' },
      ],
    },
  },
  {
    slug: 'com-chien',
    name: 'Cơm Chiên Trứng',
    description: 'Golden fried rice with fluffy egg curds, blistered scallions, and an aromatic savory soy-sesame glaze.',
    category: 'Quick',
    cuisine: 'Vietnamese',
    difficulty: 'Easy',
    time: 18,
    prepTime: 5,
    cookTime: 13,
    rating: 4.7,
    servings: 2,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg',
    tags: ['budget', 'quick', 'comfort'],
    chefTip: 'Always use day-old refrigerated rice. Cold grains separate easily in a searing wok without turning mushy or wet.',
    nutrition: { calories: 410, protein: '15g', carbs: '62g', fat: '12g' },
    ingredients: [
      { name: 'Cold cooked rice', amount: 400, unit: 'g' },
      { name: 'Eggs', amount: 2, unit: 'pcs' },
      { name: 'Scallions', amount: 2, unit: 'stalks' },
      { name: 'Soy sauce', amount: 1, unit: 'tbsp' },
      { name: 'Sesame oil', amount: 1, unit: 'tsp' },
    ],
    steps: [
      { instruction: 'Whisk eggs thoroughly with a pinch of white pepper, scramble in hot oil into soft curds, and transfer to a side plate.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg', tip: 'Remove eggs while slightly glossy so they stay tender.' },
      { instruction: 'Heat wok until smoking, add a swirl of high-heat oil, and stir-fry chilled rice, pressing grains to break up lumps.', duration: 8, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg', tip: 'High heat is critical for proper wok hei aroma.' },
      { instruction: 'Drizzle soy sauce along the wok edges to caramelize, fold in scrambled eggs, sesame oil, and freshly sliced scallions.', duration: 7, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg', tip: 'Toss vigorously for 30 seconds before plating.' },
    ],
    vi: {
      name: 'Cơm Chiên Trứng',
      description: 'Cơm chiên vàng óng từng hạt bọc trứng mềm thơm, hành hoa xém cạnh cùng sốt đậu nành và dầu mè thơm nức mũi.',
      chefTip: 'Luôn dùng cơm nguội để qua đêm trong tủ lạnh. Hạt cơm săn lại sẽ dễ tơi trong chảo nóng mà không bị nhão hay dính bết.',
      ingredients: [
        { name: 'Cơm nguội', amount: 400, unit: 'g' },
        { name: 'Trứng gà', amount: 2, unit: 'quả' },
        { name: 'Hành lá', amount: 2, unit: 'nhánh' },
        { name: 'Nước tương', amount: 1, unit: 'muỗng canh' },
        { name: 'Dầu mè', amount: 1, unit: 'muỗng cà phê' },
      ],
      steps: [
        { instruction: 'Đánh tan trứng với chút tiêu sọ, xào nhanh trên chảo dầu nóng cho vừa chín tới rồi trút ra đĩa riêng.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg', tip: 'Giữ trứng hơi ướt nhẹ để trứng giữ độ mềm ngọt.' },
        { instruction: 'Đun chảo lòng sâu thật nóng, cho dầu ăn vào phi thơm rồi trút cơm nguội vào đảo đều tay, ấn nhẹ cho tơi hạt.', duration: 8, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg', tip: 'Lửa lớn là yếu tố quyết định mùi thơm xém chảo (wok hei).' },
        { instruction: 'Rưới nước tương men theo thành chảo để dậy mùi thơm, trút trứng và hành lá thái nhỏ vào đảo đều cùng dầu mè.', duration: 7, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Malaysian_Chinese_fried_rice.jpg/960px-Malaysian_Chinese_fried_rice.jpg', tip: 'Xốc chảo nhanh 30 giây rồi bày ra đĩa thưởng thức nóng.' },
      ],
    },
  },
  {
    slug: 'chicken-teriyaki',
    name: 'Chicken Teriyaki',
    description: 'Glossy caramelized chicken thighs coated in an authentic sweet-salty Japanese mirin and ginger glaze.',
    category: 'Main',
    cuisine: 'Japanese',
    difficulty: 'Easy',
    time: 30,
    prepTime: 8,
    cookTime: 22,
    rating: 4.8,
    servings: 3,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg',
    tags: ['high-protein', 'quick'],
    chefTip: 'Sear chicken skin-side down without disturbing it for 8–10 minutes to render the fat and achieve deeply crispy skin before glazing.',
    nutrition: { calories: 460, protein: '38g', carbs: '18g', fat: '24g' },
    ingredients: [
      { name: 'Chicken thighs', amount: 600, unit: 'g' },
      { name: 'Soy sauce', amount: 60, unit: 'ml' },
      { name: 'Mirin', amount: 40, unit: 'ml' },
      { name: 'Brown sugar', amount: 25, unit: 'g' },
      { name: 'Ginger', amount: 15, unit: 'g' },
    ],
    steps: [
      { instruction: 'Whisk soy sauce, mirin, brown sugar, and freshly grated ginger together in a bowl until sugar dissolves completely.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg', tip: 'Fresh ginger cuts through the richness of the tare.' },
      { instruction: 'Place seasoned chicken thighs skin-side down in a heavy stainless steel or cast iron skillet over medium-high heat.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg', tip: 'Pour off excess rendered fat before introducing the sauce.' },
      { instruction: 'Flip chicken, pour in the glaze mixture, and simmer vigorously while spooning glaze over the meat until lacquered and reduced.', duration: 16, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg', tip: 'Rest for 4 minutes before carving against the grain.' },
    ],
    vi: {
      name: 'Gà Sốt Teriyaki',
      description: 'Đùi gà áp chảo óng ánh ngấm đều lớp sốt teriyaki ngọt mặn kiểu Nhật Bản thơm lừng hương gừng và rượu mirin.',
      chefTip: 'Áp chảo mặt da gà úp xuống trong 8–10 phút mà không lật để mỡ gà chảy ra và lớp da đạt độ giòn sâu trước khi rưới sốt.',
      ingredients: [
        { name: 'Đùi gà rút xương', amount: 600, unit: 'g' },
        { name: 'Nước tương Nhật', amount: 60, unit: 'ml' },
        { name: 'Rượu mirin', amount: 40, unit: 'ml' },
        { name: 'Đường nâu', amount: 25, unit: 'g' },
        { name: 'Gừng tươi', amount: 15, unit: 'g' },
      ],
      steps: [
        { instruction: 'Khuấy đều nước tương, mirin, đường nâu và gừng tươi nạo nhuyễn trong bát cho tan hết đường.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg', tip: 'Gừng tươi giúp cân bằng vị ngọt đậm của sốt tare.' },
        { instruction: 'Đặt đùi gà áp mặt da xuống chảo gang nóng trên lửa vừa cao cho da vàng giòn rụm.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg', tip: 'Chắt bớt mỡ gà trong chảo trước khi đổ nước sốt vào.' },
        { instruction: 'Lật mặt thịt gà, đổ sốt teriyaki vào đun sôi liu riu, liên tục múc sốt rưới đều lên gà đến khi sốt sánh bóng keo lại.', duration: 16, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg/960px-Bowl_of_Teriyaki_chicken_and_beef_YakinikuCNE.jpg', tip: 'Để thịt nghỉ 4 phút trước khi thái lát mỏng.' },
      ],
    },
  },
  {
    slug: 'pasta-carbonara',
    name: 'Pasta Carbonara',
    description: 'Silky, velvety spaghetti tossed with egg yolks, sharp Pecorino Romano, and crispy rendered pancetta.',
    category: 'Main',
    cuisine: 'Italian',
    difficulty: 'Medium',
    time: 25,
    prepTime: 10,
    cookTime: 15,
    rating: 4.9,
    servings: 2,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg',
    tags: ['comfort', 'classic'],
    chefTip: 'Never add eggs over direct heat. Emulsify the egg yolk-pecorino paste using starchy pasta water with the pan resting off the burner to avoid scrambling.',
    nutrition: { calories: 580, protein: '26g', carbs: '64g', fat: '25g' },
    ingredients: [
      { name: 'Spaghetti', amount: 220, unit: 'g' },
      { name: 'Pancetta', amount: 120, unit: 'g' },
      { name: 'Egg yolks', amount: 3, unit: 'pcs' },
      { name: 'Pecorino', amount: 70, unit: 'g' },
      { name: 'Black pepper', amount: 2, unit: 'tsp' },
    ],
    steps: [
      { instruction: 'Boil spaghetti in vigorously boiling salted water until 1 minute shy of al dente. Reserve half a mug of pasta cooking liquid.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg', tip: 'The water should taste like the sea.' },
      { instruction: 'Slowly render pancetta in a wide skillet until golden and crisp; toast freshly cracked black peppercorns directly in the rendered fat.', duration: 7, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg', tip: 'Toasting pepper releases essential spicy aromatics.' },
      { instruction: 'Remove pan from heat. Transfer hot pasta in, pour in whisked egg yolk and pecorino paste, tossing continuously with pasta water into a glossy cream.', duration: 8, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg', tip: 'Emulsify rapidly to create a mirror-smooth sheen.' },
    ],
    vi: {
      name: 'Mì Ý Carbonara',
      description: 'Sợi mì spaghetti mượt mà hòa quyện trong lớp sốt lòng đỏ trứng gà, phô mai Pecorino Romano đậm đà và thịt pancetta giòn rụm.',
      chefTip: 'Tuyệt đối không đun trứng trực tiếp trên bếp lửa. Hãy nhấc chảo ra khỏi bếp, dùng nước luộc mì nóng để nhũ hóa sốt trứng mịn màng mà không bị vón cục.',
      ingredients: [
        { name: 'Mì Spaghetti', amount: 220, unit: 'g' },
        { name: 'Thịt Pancetta (hoặc thịt hun khói)', amount: 120, unit: 'g' },
        { name: 'Lòng đỏ trứng', amount: 3, unit: 'quả' },
        { name: 'Phô mai Pecorino bào', amount: 70, unit: 'g' },
        { name: 'Tiêu đen xay', amount: 2, unit: 'muỗng cà phê' },
      ],
      steps: [
        { instruction: 'Luộc mì spaghetti trong nồi nước sôi có muối cho đến khi vừa chín tới (al dente). Giữ lại nửa cốc nước luộc mì.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg', tip: 'Nước luộc mì nên có độ mặn đậm đà như nước biển.' },
        { instruction: 'Áp chảo pancetta trên lửa vừa cho đến khi mỡ tứa ra và thịt giòn vàng; rang tiêu đen trực tiếp trong chảo mỡ nóng.', duration: 7, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg', tip: 'Rang tiêu trong mỡ giúp kích hoạt toàn bộ tinh dầu thơm nồng.' },
        { instruction: 'Nhấc chảo khỏi bếp, trút mì nóng vào, đổ hỗn hợp lòng đỏ trứng và phô mai vào rồi đảo liên tục với nước luộc mì thành sốt kem sánh mịn.', duration: 8, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Espaguetis_carbonara.jpg/960px-Espaguetis_carbonara.jpg', tip: 'Đảo thật nhanh tay để tạo độ bóng mượt như gương.' },
      ],
    },
  },
  {
    slug: 'pancake',
    name: 'Buttermilk Pancakes',
    description: 'Fluffy, cloud-like breakfast pancakes with golden crisp edges, served with melted butter and pure maple syrup.',
    category: 'Breakfast',
    cuisine: 'American',
    difficulty: 'Easy',
    time: 20,
    prepTime: 8,
    cookTime: 12,
    rating: 4.7,
    servings: 3,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg',
    tags: ['breakfast', 'comfort'],
    chefTip: 'Do not overmix! A lumpy batter guarantees tender pancakes. Let the batter rest for 10 minutes so the baking powder fully activates.',
    nutrition: { calories: 340, protein: '9g', carbs: '48g', fat: '12g' },
    ingredients: [
      { name: 'Flour', amount: 180, unit: 'g' },
      { name: 'Buttermilk', amount: 240, unit: 'ml' },
      { name: 'Egg', amount: 1, unit: 'pc' },
      { name: 'Butter', amount: 35, unit: 'g' },
      { name: 'Maple syrup', amount: 60, unit: 'ml' },
    ],
    steps: [
      { instruction: 'Whisk all-purpose flour, baking powder, salt, and sugar in a large bowl. Separately combine buttermilk, melted butter, and egg.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg', tip: 'Have wet ingredients at room temperature.' },
      { instruction: 'Gently fold wet into dry ingredients just until combined. Small flour pockets are desirable and create pockets of lightness.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg', tip: 'Rest batter for 5-10 minutes before cooking.' },
      { instruction: 'Ladle batter onto a lightly greased hot griddle. Cook until surface bubbles pop and stay open, flip once, and cook until golden brown.', duration: 12, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg', tip: 'Serve immediately with warm maple syrup.' },
    ],
    vi: {
      name: 'Bánh Kếp Buttermilk',
      description: 'Bánh kếp mềm xốp bồng bềnh với viền giòn vàng ruộm, thưởng thức cùng bơ chảy thơm ngậy và siro phong nguyên chất.',
      chefTip: 'Đừng trộn bột quá kỹ! Bột còn hơi lợn cợn nhẹ chính là bí quyết giúp bánh nở xốp mềm mại. Để bột nghỉ 10 phút trước khi rán.',
      ingredients: [
        { name: 'Bột mì đa dụng', amount: 180, unit: 'g' },
        { name: 'Sữa chua Buttermilk (hoặc sữa tươi pha chanh)', amount: 240, unit: 'ml' },
        { name: 'Trứng gà', amount: 1, unit: 'quả' },
        { name: 'Bơ lạt đun chảy', amount: 35, unit: 'g' },
        { name: 'Siro phong (Maple syrup)', amount: 60, unit: 'ml' },
      ],
      steps: [
        { instruction: 'Trộn bột mì, bột nở, muối và đường trong âu lớn. Ở âu riêng, đánh tan buttermilk, bơ đun chảy và trứng gà.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg', tip: 'Để các nguyên liệu lỏng ở nhiệt độ phòng trước khi làm.' },
        { instruction: 'Đổ nguyên liệu ướt vào âu bột khô, khuấy nhẹ cho hòa quyện. Vẫn còn vài lợn cợn bột nhỏ là hoàn hảo.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg', tip: 'Để bột nghỉ 5-10 phút cho bột nở kích hoạt.' },
        { instruction: 'Múc từng muỗng bột lên chảo chống dính nóng nhẹ có quét bơ. Rán đến khi bề mặt nổi bọt khí thì lật mặt bánh rán vàng nâu.', duration: 12, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/92/Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg/960px-Buttermilk_pancakes%2C_cr%C3%A8me_fraiche%2C_berry_compote%2C_fresh_berries_%26_maple_syrup_-_Malt_Cafe_2026-04-22.jpg', tip: 'Ăn ngay khi còn nóng hổi cùng siro phong.' },
      ],
    },
  },
  {
    slug: 'matcha-latte',
    name: 'Iced Matcha Latte',
    description: 'Earthy ceremonial Uji matcha shaken with sweet creamy oat or whole milk served over crystal clear ice.',
    category: 'Drinks',
    cuisine: 'Japanese',
    difficulty: 'Easy',
    time: 7,
    prepTime: 5,
    cookTime: 2,
    rating: 4.6,
    servings: 1,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Iced_green_tea_latte.jpg/960px-Iced_green_tea_latte.jpg',
    tags: ['vegetarian', 'refreshing', 'caffeine'],
    chefTip: 'Sift your matcha powder through a fine mesh strainer to eliminate lumps, and use 75°C water to prevent scorching the delicate catechins.',
    nutrition: { calories: 120, protein: '4g', carbs: '16g', fat: '4g' },
    ingredients: [
      { name: 'Matcha', amount: 2, unit: 'tsp' },
      { name: 'Warm water', amount: 60, unit: 'ml' },
      { name: 'Milk', amount: 180, unit: 'ml' },
      { name: 'Ice', amount: 1, unit: 'cup' },
    ],
    steps: [
      { instruction: 'Sift ceremonial matcha into a chawan or bowl, add 75°C water, and whisk in a rapid "W" motion with a bamboo chasen until a fine micro-foam forms.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Iced_green_tea_latte.jpg/960px-Iced_green_tea_latte.jpg', tip: 'Whisk from your wrist, not your elbow.' },
      { instruction: 'Fill a tall chilled glass with clear ice cubes, pour in cold whole or oat milk, and gently float the frothed green matcha on top.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Iced_green_tea_latte.jpg/960px-Iced_green_tea_latte.jpg', tip: 'Pour matcha slowly over the ice to create two distinct editorial layers.' },
    ],
    vi: {
      name: 'Matcha Latte Đá',
      description: 'Bột matcha Uji thượng hạng hòa quyện cùng sữa tươi yến mạch béo nhẹ, thưởng thức mát lạnh sảng khoái trên đá viên tinh khiết.',
      chefTip: 'Rây bột matcha qua lưới lọc mịn để tránh vón cục, và dùng nước ấm khoảng 75°C để không làm đắng các chất chống oxy hóa tự nhiên.',
      ingredients: [
        { name: 'Bột matcha nguyên chất', amount: 2, unit: 'muỗng cà phê' },
        { name: 'Nước ấm (75°C)', amount: 60, unit: 'ml' },
        { name: 'Sữa tươi hoặc sữa yến mạch', amount: 180, unit: 'ml' },
        { name: 'Đá viên', amount: 1, unit: 'cốc' },
      ],
      steps: [
        { instruction: 'Rây matcha vào bát chawan, thêm nước ấm 75°C và đánh nhanh theo hình chữ "W" bằng chổi chasen cho đến khi nổi bọt mịn.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Iced_green_tea_latte.jpg/960px-Iced_green_tea_latte.jpg', tip: 'Đánh từ cổ tay thật dẻo dai thay vì cả cánh tay.' },
        { instruction: 'Cho đá đầy ly cao, rót sữa tươi vào rồi nhẹ nhàng rót lớp matcha đánh bọt lên trên cùng.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Iced_green_tea_latte.jpg/960px-Iced_green_tea_latte.jpg', tip: 'Rót matcha từ từ lên đá để tạo 2 tầng màu tuyệt đẹp.' },
      ],
    },
  },
  {
    slug: 'strawberry-smoothie',
    name: 'Strawberry Smoothie',
    description: 'Bright, velvety and naturally sweet with fresh sun-ripened strawberries, thick Greek yogurt, and banana.',
    category: 'Drinks',
    cuisine: 'Global',
    difficulty: 'Easy',
    time: 5,
    prepTime: 4,
    cookTime: 1,
    rating: 4.6,
    servings: 2,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Glass_of_strawberry_smoothie_%286828826294%29.jpg/960px-Glass_of_strawberry_smoothie_%286828826294%29.jpg',
    tags: ['healthy', 'vegetarian', 'quick'],
    chefTip: 'Using frozen banana slices gives the smoothie an ultra-creamy, milkshake-like texture without needing crushed ice.',
    nutrition: { calories: 190, protein: '8g', carbs: '32g', fat: '3g' },
    ingredients: [
      { name: 'Strawberries', amount: 250, unit: 'g' },
      { name: 'Greek yogurt', amount: 150, unit: 'g' },
      { name: 'Banana', amount: 1, unit: 'pc' },
      { name: 'Milk', amount: 180, unit: 'ml' },
    ],
    steps: [
      { instruction: 'Hull strawberries and add alongside frozen banana, cold milk, and rich Greek yogurt into a high-speed blender jug.', duration: 1, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Glass_of_strawberry_smoothie_%286828826294%29.jpg/960px-Glass_of_strawberry_smoothie_%286828826294%29.jpg', tip: 'Liquid goes in first to prevent blades from jamming.' },
      { instruction: 'Blend on low speed for 15 seconds, then ramp to maximum speed for 45 seconds until silky smooth and pastel pink.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Glass_of_strawberry_smoothie_%286828826294%29.jpg/960px-Glass_of_strawberry_smoothie_%286828826294%29.jpg', tip: 'Garnish with a fresh strawberry slice.' },
    ],
    vi: {
      name: 'Sinh Tố Dâu Tây Chuối',
      description: 'Món sinh tố tươi mát, sánh mịn và ngọt thanh tự nhiên từ dâu tây chín mọng, sữa chua Hy Lạp đậm đà và chuối đông lạnh.',
      chefTip: 'Dùng chuối đã cắt lát đông lạnh sẽ giúp ly sinh tố sánh mịn đặc như kem mà không cần phải cho thêm đá viên làm loãng vị.',
      ingredients: [
        { name: 'Dâu tây tươi', amount: 250, unit: 'g' },
        { name: 'Sữa chua Hy Lạp', amount: 150, unit: 'g' },
        { name: 'Chuối đông lạnh', amount: 1, unit: 'trái' },
        { name: 'Sữa tươi', amount: 180, unit: 'ml' },
      ],
      steps: [
        { instruction: 'Bỏ cuống dâu tây, cho vào cối xay cùng chuối đông lạnh, sữa tươi và sữa chua Hy Lạp.', duration: 1, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Glass_of_strawberry_smoothie_%286828826294%29.jpg/960px-Glass_of_strawberry_smoothie_%286828826294%29.jpg', tip: 'Cho nguyên liệu lỏng vào trước để lưỡi dao không bị kẹt.' },
        { instruction: 'Xay ở tốc độ thấp 15 giây rồi tăng lên tốc độ tối đa 45 giây đến khi hỗn hợp nhuyễn mịn có màu hồng pastel.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/93/Glass_of_strawberry_smoothie_%286828826294%29.jpg/960px-Glass_of_strawberry_smoothie_%286828826294%29.jpg', tip: 'Trang trí miệng ly bằng một lát dâu tây tươi.' },
      ],
    },
  },
  {
    slug: 'vietnamese-iced-coffee',
    name: 'Vietnamese Iced Coffee',
    description: 'Intense dark roast drip coffee bloomed through a traditional stainless steel phin filter, paired with rich condensed milk.',
    category: 'Drinks',
    cuisine: 'Vietnamese',
    difficulty: 'Easy',
    time: 8,
    prepTime: 3,
    cookTime: 5,
    rating: 4.9,
    servings: 1,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg',
    tags: ['caffeine', 'classic', 'sweet'],
    chefTip: 'Pour 20ml hot water into the phin first to bloom the grounds for 45 seconds before adding the remaining hot water for optimal extraction.',
    nutrition: { calories: 180, protein: '3g', carbs: '28g', fat: '5g' },
    ingredients: [
      { name: 'Vietnamese coffee', amount: 25, unit: 'g' },
      { name: 'Condensed milk', amount: 35, unit: 'ml' },
      { name: 'Hot water', amount: 120, unit: 'ml' },
      { name: 'Ice', amount: 1, unit: 'cup' },
    ],
    steps: [
      { instruction: 'Pour sweetened condensed milk into the base of a heatproof glass. Place phin filter on top with freshly ground dark roast coffee.', duration: 2, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg', tip: 'Gently screw the press plate without over-tightening.' },
      { instruction: 'Bloom coffee with a splash of 95°C water for 30 seconds, then fill the chamber with hot water and cover while it slowly drips.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg', tip: 'Ideal drip time is 4 to 5 minutes.' },
      { instruction: 'Vigorously stir the hot concentrated coffee with the condensed milk until combined, then pour over a glass packed with ice.', duration: 2, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg', tip: 'Enjoy immediately with a glass straw.' },
    ],
    vi: {
      name: 'Cà Phê Sữa Đá',
      description: 'Cà phê rang đậm đậm đà nhỏ giọt qua chiếc phin kim loại truyền thống, quyện cùng sữa đặc ngọt thơm và đá lạnh mát rượi.',
      chefTip: 'Châm 20ml nước sôi vào phin trước để ủ cà phê trong 45 giây cho bột cà phê nở đều rồi mới châm tiếp lượng nước sôi còn lại.',
      ingredients: [
        { name: 'Bột cà phê mộc nguyên chất', amount: 25, unit: 'g' },
        { name: 'Sữa đặc có đường', amount: 35, unit: 'ml' },
        { name: 'Nước sôi (95°C)', amount: 120, unit: 'ml' },
        { name: 'Đá bi tinh khiết', amount: 1, unit: 'cốc' },
      ],
      steps: [
        { instruction: 'Rót sữa đặc vào đáy ly chịu nhiệt. Đặt phin lên trên miệng ly và cho bột cà phê xay vừa vào phin.', duration: 2, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg', tip: 'Vặn nhẹ tấm nén vừa tay, không siết quá chặt.' },
        { instruction: 'Ủ cà phê với chút nước sôi trong 30 giây, sau đó châm đầy nước sôi và đậy nắp để cà phê nhỏ giọt chậm rãi.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg', tip: 'Thời gian nhỏ giọt lý tưởng từ 4 đến 5 phút.' },
        { instruction: 'Dùng muỗng khuấy đều cà phê nóng đậm đặc với sữa đặc cho hòa quyện, sau đó trút vào ly đầy đá viên.', duration: 2, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg/960px-C%C3%80_PH%C3%8A_S%E1%BB%AEA_PHA_PHIN.jpg', tip: 'Thưởng thức ngay khi còn lạnh sâu.' },
      ],
    },
  },
  {
    slug: 'peach-tea',
    name: 'Peach Iced Tea',
    description: 'Refreshing cold-brewed black tea infused with sweet ripe peach nectar, Meyer lemon, and fresh mint leaves.',
    category: 'Drinks',
    cuisine: 'Global',
    difficulty: 'Easy',
    time: 12,
    prepTime: 6,
    cookTime: 6,
    rating: 4.5,
    servings: 2,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg',
    tags: ['refreshing', 'vegetarian', 'summer'],
    chefTip: 'Lightly macerate the peach slices with organic cane sugar 10 minutes prior to brewing to extract maximum natural juice and flavor.',
    nutrition: { calories: 95, protein: '0g', carbs: '24g', fat: '0g' },
    ingredients: [
      { name: 'Black tea', amount: 2, unit: 'bags' },
      { name: 'Peach', amount: 2, unit: 'pcs' },
      { name: 'Lemon', amount: 1, unit: 'pc' },
      { name: 'Sugar', amount: 25, unit: 'g' },
    ],
    steps: [
      { instruction: 'Brew black tea in fresh boiling water for 4 minutes. Stir in natural cane sugar while hot until fully dissolved, then chill.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg', tip: 'Avoid over-steeping black tea to prevent bitterness.' },
      { instruction: 'Muddle ripe peach slices with fresh lemon juice in a cocktail shaker or pitcher to release the sweet fragrant juices.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg', tip: 'Keep a few slices intact for gorgeous presentation.' },
      { instruction: 'Combine steeped tea with muddled fruit, strain over plenty of cracked ice, and garnish with fresh mint sprigs and peach wedges.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg', tip: 'Serve extra chilled.' },
    ],
    vi: {
      name: 'Trà Đào Thanh Mát',
      description: 'Trà đen hảo hạng ủ lạnh thơm thanh, kết hợp cùng đào giòn ngâm ngọt dịu, nước cốt chanh tươi và lá bạc hà.',
      chefTip: 'Ướp nhẹ các lát đào với một chút đường mía 10 phút trước khi pha để kích thích quả tiết ra vị ngọt thơm tự nhiên nhất.',
      ingredients: [
        { name: 'Trà túi lọc hoặc trà đen', amount: 2, unit: 'gói' },
        { name: 'Đào ngâm giòn', amount: 2, unit: 'trái' },
        { name: 'Chanh vàng', amount: 1, unit: 'trái' },
        { name: 'Đường phèn hoặc đường mía', amount: 25, unit: 'g' },
      ],
      steps: [
        { instruction: 'Ủ trà đen trong nước sôi khoảng 4 phút. Khuấy tan đường khi trà còn nóng rồi để nguội.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg', tip: 'Không ngâm trà quá lâu tránh vị chát đắng.' },
        { instruction: 'Dầm nhẹ vài lát đào cùng nước cốt chanh tươi trong bình lắc để lấy nước cốt đào thơm nồng.', duration: 4, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg', tip: 'Giữ lại vài lát đào nguyên miếng để trang trí.' },
        { instruction: 'Hòa trà với nước cốt đào, rót vào ly nhiều đá viên và trang trí bằng ngọn bạc hà tươi cùng miếng đào giòn.', duration: 3, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Peach_iced_tea_with_orange_slices.jpg/960px-Peach_iced_tea_with_orange_slices.jpg', tip: 'Uống thật lạnh để giải nhiệt.' },
      ],
    },
  },
  {
    slug: 'grilled-chicken',
    name: 'Herb Grilled Chicken',
    description: 'Tender free-range chicken breasts marinated in extra virgin olive oil, minced garlic, cracked peppercorns and garden rosemary.',
    category: 'Main',
    cuisine: 'Global',
    difficulty: 'Easy',
    time: 35,
    prepTime: 12,
    cookTime: 23,
    rating: 4.7,
    servings: 3,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg',
    tags: ['high-protein', 'healthy', 'low-carb'],
    chefTip: 'Pound chicken breasts to an even 1.5cm thickness before marinating so they cook uniformly without drying out the slender edges.',
    nutrition: { calories: 380, protein: '46g', carbs: '2g', fat: '18g' },
    ingredients: [
      { name: 'Chicken breast', amount: 600, unit: 'g' },
      { name: 'Lemon', amount: 1, unit: 'pc' },
      { name: 'Garlic', amount: 3, unit: 'cloves' },
      { name: 'Olive oil', amount: 2, unit: 'tbsp' },
      { name: 'Mixed herbs', amount: 1, unit: 'tbsp' },
    ],
    steps: [
      { instruction: 'Whisk olive oil, freshly squeezed lemon juice, crushed garlic, and finely minced fresh herbs in a bowl, then coat chicken thoroughly.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg', tip: 'Marinate for at least 20 minutes for maximum tenderness.' },
      { instruction: 'Preheat a heavy grill pan to high heat. Sear chicken without moving for 6 minutes per side until prominent charred grill marks appear.', duration: 20, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg', tip: 'Internal temperature should register 74°C.' },
      { instruction: 'Transfer chicken to a warm cutting board and rest for 5 full minutes before slicing on a bias to lock in all savory juices.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg', tip: 'Drizzle remaining resting juices over the slices.' },
    ],
    vi: {
      name: 'Gà Nướng Thảo Mộc',
      description: 'Ức gà phi lê mềm mọng nước ướp cùng dầu ô liu nguyên chất, tỏi tươi nghiền nát, tiêu sọ và hương thảo thơm lừng.',
      chefTip: 'Dùng búa dần thịt vỗ nhẹ ức gà cho có độ dày đều khoảng 1.5cm trước khi ướp để gà chín đều mà không bị khô xơ phần đuôi thịt mỏng.',
      ingredients: [
        { name: 'Ức gà phi lê tươi', amount: 600, unit: 'g' },
        { name: 'Chanh vàng', amount: 1, unit: 'trái' },
        { name: 'Tỏi băm nhỏ', amount: 3, unit: 'tép' },
        { name: 'Dầu ô liu nguyên chất', amount: 2, unit: 'muỗng canh' },
        { name: 'Hương thảo & thảo mộc khô', amount: 1, unit: 'muỗng canh' },
      ],
      steps: [
        { instruction: 'Trộn đều dầu ô liu, nước cốt chanh, tỏi băm và thảo mộc băm nhỏ, sau đó ướp đều lên từng miếng ức gà.', duration: 10, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg', tip: 'Nên ướp thịt ít nhất 20 phút cho ngấm sâu.' },
        { instruction: 'Làm nóng chảo nướng hoặc bếp nướng ở nhiệt độ cao. Áp chảo gà 6 phút mỗi mặt đến khi có vệt nướng xém vàng đẹp mắt.', duration: 20, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg', tip: 'Nhiệt độ tâm thịt đạt 74°C là thịt vừa chín tới.' },
        { instruction: 'Cho thịt ra thớt gỗ để thịt nghỉ 5 phút trước khi thái lát chéo để giữ trọn vẹn nước ngọt trong từng thớ thịt.', duration: 5, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Pesto_Chicken_and_Grilled_Zucchini.jpg/960px-Pesto_Chicken_and_Grilled_Zucchini.jpg', tip: 'Rưới phần nước thịt tiết ra lên từng lát gà khi phục vụ.' },
      ],
    },
  },
  {
    slug: 'bun-thit-nuong',
    name: 'Bún Thịt Nướng',
    description: 'Charred lemongrass pork over delicate vermicelli rice noodles, paired with crisp herbs, crushed peanuts and nuoc cham dressing.',
    category: 'Main',
    cuisine: 'Vietnamese',
    difficulty: 'Medium',
    time: 45,
    prepTime: 20,
    cookTime: 25,
    rating: 4.8,
    servings: 3,
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg',
    tags: ['high-protein', 'street-food'],
    chefTip: 'Finely bruise fresh lemongrass stalks before mincing. The released essential oils coat the pork and caramelize brilliantly over direct heat.',
    nutrition: { calories: 540, protein: '34g', carbs: '65g', fat: '16g' },
    ingredients: [
      { name: 'Pork shoulder', amount: 500, unit: 'g' },
      { name: 'Rice noodles', amount: 300, unit: 'g' },
      { name: 'Lemongrass', amount: 2, unit: 'stalks' },
      { name: 'Carrot', amount: 1, unit: 'pc' },
      { name: 'Fresh herbs', amount: 1, unit: 'bunch' },
    ],
    steps: [
      { instruction: 'Slice pork shoulder into thin ribbons; marinate with pounded lemongrass, fish sauce, dark soy, honey, and shallots.', duration: 15, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg', tip: 'Marinate chilled for at least 30 minutes if time permits.' },
      { instruction: 'Grill pork over hot charcoal or in a smoking cast-iron grill pan until deeply caramelized and lightly charred along the edges.', duration: 18, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg', tip: 'Do not overcrowd pan so pork chars instead of steams.' },
      { instruction: 'Layer bowls with cooked vermicelli noodles, fresh mint, perilla, pickled daikon and carrot, sliced cucumber, and sizzling pork. Spoon over nuoc cham.', duration: 12, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg', tip: 'Top with crushed roasted peanuts and crispy fried shallots.' },
    ],
    vi: {
      name: 'Bún Thịt Nướng',
      description: 'Thịt heo ướp sả nướng than thơm lừng trên nền bún tươi mềm mịn, ăn kèm rau sống thanh mát, đậu phộng rang giòn và nước mắm chua ngọt.',
      chefTip: 'Đập dập nhẹ gốc sả tươi trước khi băm nhuyễn. Tinh dầu sả tiết ra sẽ quyện chặt vào thớ thịt và xém cạnh vàng ươm khi nướng than.',
      ingredients: [
        { name: 'Thịt nạc vai heo', amount: 500, unit: 'g' },
        { name: 'Bún tươi', amount: 300, unit: 'g' },
        { name: 'Sả tươi', amount: 2, unit: 'cây' },
        { name: 'Cà rốt', amount: 1, unit: 'củ' },
        { name: 'Rau sống ăn kèm', amount: 1, unit: 'mớ' },
      ],
      steps: [
        { instruction: 'Thái thịt nạc vai thành dải mỏng vừa ăn; ướp cùng sả băm, nước mắm ngon, mật ong, tiêu sọ và hành tím băm.', duration: 15, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg', tip: 'Ướp thịt trong tủ mát ít nhất 30 phút để thịt ngấm vị.' },
        { instruction: 'Nướng thịt trên than hoa đỏ rực hoặc chảo nướng gang nóng cho đến khi thịt xém cạnh và dậy mùi thơm nức.', duration: 18, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg', tip: 'Không xếp thịt quá dày để thịt được xém đều.' },
        { instruction: 'Xếp bún tươi vào tô, thêm rau thơm, dưa leo, đồ chua cà rốt và thịt nướng nóng hổi. Rưới nước mắm chua ngọt tỏi ớt lên trên.', duration: 12, image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg/960px-Bun._BBQ_Honey_Pork_-_The_Big_Bowl_2024-01-14.jpg', tip: 'Rắc thêm đậu phộng rang giã dập và hành phi giòn.' },
      ],
    },
  },
];

export const recipes: Recipe[] = [...coreRecipes, ...worldRecipes, ...catalogRecipes];

export const categories = ['All', 'Main', 'Quick', 'Breakfast', 'Drinks'] as const;
export const cuisines = [
  'All',
  'Vietnamese',
  'Korean',
  'Japanese',
  'Chinese',
  'Thai',
  'Indian',
  'Italian',
  'French',
  'Mexican',
  'Mediterranean',
  'American',
  'Global',
] as const;
export const difficulties = ['All', 'Easy', 'Medium', 'Hard'] as const;

export function getRecipe(slug: string): Recipe | undefined {
  const staticMatch = recipes.find((r) => r.slug === slug);
  if (staticMatch) return staticMatch;

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem('cookai:ai_recipes');
      if (raw) {
        const aiList = JSON.parse(raw) as Recipe[];
        return aiList.find((r) => r.slug === slug);
      }
    } catch {
      // ignore parse errors
    }
  }
  return undefined;
}

/**
 * Returns a localized copy of the recipe according to the requested locale.
 * If locale is 'vi' and recipe.vi exists, overrides name, description, chefTip,
 * ingredients, and steps with their authentic Vietnamese translations.
 */
export function getLocalizedRecipe(recipe: Recipe, locale: string): Recipe {
  if (locale !== 'vi' || !recipe.vi) return recipe;
  return {
    ...recipe,
    name: recipe.vi.name || recipe.name,
    description: recipe.vi.description || recipe.description,
    chefTip: recipe.vi.chefTip || recipe.chefTip,
    ingredients: recipe.vi.ingredients || recipe.ingredients,
    steps: recipe.vi.steps || recipe.steps,
  };
}
