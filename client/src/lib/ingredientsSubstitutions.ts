export interface SubstituteSuggestion {
  slug?: string;
  name: string;
  viName: string;
  ratio: string;
  viRatio: string;
  bestFor: string;
  viBestFor: string;
  note: string;
  viNote: string;
  image?: string;
  isDirectMatch: boolean;
}

interface CuratedSwapRule {
  slug?: string;
  name: string;
  viName: string;
  ratio: string;
  viRatio: string;
  bestFor: string;
  viBestFor: string;
  note: string;
  viNote: string;
}

const CURATED_SWAPS: Record<string, CuratedSwapRule[]> = {
  butter: [
    { slug: 'olive-oil', name: 'Olive Oil', viName: 'Dầu ô liu', ratio: '3/4 amount', viRatio: '3/4 lượng bơ', bestFor: 'Sautéing & moist cakes', viBestFor: 'Áp chảo & nướng bánh ẩm', note: 'Use 3 tbsp olive oil per 4 tbsp butter; keeps baked goods tender with a light fruity aroma.', viNote: 'Dùng 3 muỗng dầu cho 4 muỗng bơ; giúp bánh mềm ẩm và thanh nhẹ hơn.' },
    { slug: 'coconut-oil', name: 'Coconut Oil', viName: 'Dầu dừa', ratio: '1:1', viRatio: '1:1', bestFor: 'Vegan baking & frying', viBestFor: 'Làm bánh thuần chay & chiên', note: 'Solid at room temperature like butter; use refined coconut oil for neutral flavor.', viNote: 'Đông sánh tương tự bơ; chọn loại tinh luyện nếu muốn ít mùi dừa.' },
    { slug: 'ghee', name: 'Ghee', viName: 'Bơ tinh luyện (Ghee)', ratio: '1:1', viRatio: '1:1', bestFor: 'High-heat searing & curries', viBestFor: 'Áp chảo lửa lớn & cà ri', note: 'Clarified butter with milk solids removed, offering nutty aroma and a higher smoke point.', viNote: 'Hương bơ hạt dẻ đậm đà hơn và chịu nhiệt cao không bị cháy khét.' },
  ],
  'olive-oil': [
    { slug: 'vegetable-oil', name: 'Vegetable Oil', viName: 'Dầu thực vật', ratio: '1:1', viRatio: '1:1', bestFor: 'High-heat frying & baking', viBestFor: 'Chiên xào & làm bánh', note: 'Neutral flavor lets delicate herbs and spices stand out.', viNote: 'Vị trung tính giúp giữ trọn hương thơm của nguyên liệu chính.' },
    { slug: 'butter', name: 'Unsalted Butter', viName: 'Bơ lạt', ratio: '1:1 (melted)', viRatio: '1:1 (đun chảy)', bestFor: 'Pan-searing & pasta', viBestFor: 'Áp chảo & sốt mì Ý', note: 'Adds richer, creamy mouthfeel; watch heat so milk solids do not scorch.', viNote: 'Tạo độ béo ngậy thơm bơ rõ nét hơn; lưu ý để lửa vừa.' },
    { slug: 'sesame-oil', name: 'Sesame Oil', viName: 'Dầu mè', ratio: '1:1', viRatio: '1:1', bestFor: 'Asian stir-fries & dressings', viBestFor: 'Món xào & trộn gỏi Á', note: 'Use toasted sesame oil sparingly for finishing fragrance.', viNote: 'Dầu mè rang có hương thơm rất nồng, nên phối với dầu thường nếu chiên.' },
  ],
  'heavy-cream': [
    { slug: 'coconut-milk', name: 'Coconut Cream / Milk', viName: 'Nước cốt dừa đặc', ratio: '1:1', viRatio: '1:1', bestFor: 'Soups, curries & dairy-free', viBestFor: 'Súp, cà ri & thuần chay', note: 'Spoon the thick top cream from chilled canned coconut milk for similar richness.', viNote: 'Lấy phần kem cốt đặc phía trên lon nước cốt dừa để đạt độ sánh béo tương đương.' },
    { slug: 'greek-yogurt', name: 'Greek Yogurt + Milk', viName: 'Sữa chua Hy Lạp + Sữa', ratio: '1:1', viRatio: '1:1', bestFor: 'Sauces & creamy dressings', viBestFor: 'Nước sốt & trộn salad', note: 'Stir in off-heat at the end so yogurt stays silky without curdling.', viNote: 'Cho vào sau khi tắt bếp để giữ độ mịn mượt và không bị tách nước.' },
    { slug: 'milk', name: 'Milk + Melted Butter', viName: 'Sữa tươi + Bơ đun chảy', ratio: '3/4 milk + 1/4 butter', viRatio: '3/4 sữa + 1/4 bơ', bestFor: 'Pasta sauces & baking', viBestFor: 'Sốt kem mì & làm bánh', note: 'Replicates the butterfat ratio of cream in cooked sauces and batters.', viNote: 'Bù đủ tỷ lệ chất béo bơ giúp sốt vẫn sánh mượt.' },
  ],
  milk: [
    { slug: 'oat-milk', name: 'Oat Milk', viName: 'Sữa yến mạch', ratio: '1:1', viRatio: '1:1', bestFor: 'Coffee, pancakes & baking', viBestFor: 'Pha chế, bánh kếp & nướng bánh', note: 'Naturally creamy and slightly sweet dairy-free swap.', viNote: 'Độ sánh mịn tự nhiên, vị ngọt thanh gần giống sữa bò nhất.' },
    { slug: 'almond-milk', name: 'Almond Milk', viName: 'Sữa hạnh nhân', ratio: '1:1', viRatio: '1:1', bestFor: 'Smoothies & light batters', viBestFor: 'Sinh tố & bột bánh nhẹ', note: 'Choose unsweetened plain almond milk for savory dishes.', viNote: 'Ưu tiên loại không đường khi dùng cho các món mặn hoặc súp.' },
    { slug: 'coconut-milk', name: 'Coconut Milk', viName: 'Nước cốt dừa loãng', ratio: '1:1', viRatio: '1:1', bestFor: 'Curries & desserts', viBestFor: 'Cà ri, chè & tráng miệng', note: 'Adds subtle tropical richness.', viNote: 'Tạo vị béo thơm nhiệt đới rất hợp món Á.' },
  ],
  egg: [
    { slug: 'banana', name: 'Mashed Ripe Banana', viName: 'Chuối chín nghiền', ratio: '1/4 cup per egg', viRatio: '60g (1/2 quả) / 1 trứng', bestFor: 'Pancakes, muffins & brownies', viBestFor: 'Bánh kếp & bánh nướng ngọt', note: 'Provides moisture and binding with mild natural sweetness.', viNote: 'Giúp kết dính và tạo độ ẩm mềm cho bánh ngọt thuần chay.' },
    { slug: 'tofu', name: 'Blended Silken Tofu', viName: 'Đậu hũ non xay mịn', ratio: '1/4 cup per egg', viRatio: '60g / 1 trứng', bestFor: 'Dense cakes & custards', viBestFor: 'Bánh bông lan đặc & sốt kem', note: 'Neutral taste adds protein and smooth moisture without altering flavor.', viNote: 'Vị trung tính, bổ sung đạm và độ mịn mà không át mùi bánh.' },
    { slug: 'flax-eggs', name: 'Ground Flaxseed + Water', viName: 'Hạt lanh xay + Nước', ratio: '1 tbsp + 3 tbsp water', viRatio: '1 muỗng hạt lanh + 3 muỗng nước', bestFor: 'Cookies & quick breads', viBestFor: 'Bánh quy & bánh mì nhanh', note: 'Let sit 5 minutes until gelled before mixing into batter.', viNote: 'Ngâm 5 phút cho nở sánh như lòng trắng trứng trước khi trộn bột.' },
  ],
  'fish-sauce': [
    { slug: 'soy-sauce', name: 'Soy Sauce + Lime Juice', viName: 'Nước tương + Nước cốt chanh', ratio: '1 tbsp + few drops lime', viRatio: '1:1 kèm vài giọt chanh', bestFor: 'Stir-fries & marinades', viBestFor: 'Món xào & nước ướp', note: 'Soy sauce delivers salt and umami while citrus brightens the finish.', viNote: 'Giữ được vị mặn ngọt umami; có thể thêm chút muối nếu cần đậm hơn.' },
    { slug: 'worcestershire-sauce', name: 'Worcestershire Sauce', viName: 'Sốt Worcestershire', ratio: '1:1', viRatio: '1:1', bestFor: 'Broths & savory braises', viBestFor: 'Nước dùng & món kho', note: 'Contains fermented anchovies for a surprisingly close umami depth.', viNote: 'Có thành phần cá cơm lên men nên vị mặn đậm rất gần nước mắm.' },
    { slug: 'miso', name: 'White Miso + Warm Water', viName: 'Tương Miso trắng + Nước', ratio: '1 tbsp miso + 2 tbsp water', viRatio: '1 Miso + 2 nước ấm', bestFor: 'Vegan soups & dressings', viBestFor: 'Súp & nước chấm thuần chay', note: 'Rich fermented umami ideal for plant-based cooking.', viNote: 'Lựa chọn thuần chay giàu vị ngọt tự nhiên umami.' },
  ],
  'soy-sauce': [
    { slug: 'tamari', name: 'Tamari', viName: 'Nước tương Tamari', ratio: '1:1', viRatio: '1:1', bestFor: 'Gluten-free cooking', viBestFor: 'Món ăn không Gluten', note: 'Richer, less salty Japanese soy sauce made without wheat.', viNote: 'Đậm vị umami hơn xì dầu thường và hoàn toàn không chứa lúa mì.' },
    { slug: 'fish-sauce', name: 'Fish Sauce (diluted)', viName: 'Nước mắm pha loãng', ratio: '1/2 amount + pinch sugar', viRatio: '1/2 lượng + chút đường', bestFor: 'Southeast Asian stir-fries', viBestFor: 'Món xào & kho Đông Nam Á', note: 'Stronger salinity—use half the volume first and taste.', viNote: 'Độ mặn cao hơn xì dầu nên hãy giảm một nửa lượng ban đầu.' },
    { slug: 'worcestershire-sauce', name: 'Worcestershire Sauce', viName: 'Sốt Worcestershire', ratio: '1:1', viRatio: '1:1', bestFor: 'Marinades & glazes', viBestFor: 'Ướp thịt & sốt áp chảo', note: 'Adds dark color, savoriness, and gentle tang.', viNote: 'Mang lại màu nâu đẹp và vị mặn ngọt hài hòa.' },
  ],
  'oyster-sauce': [
    { slug: 'hoisin-sauce', name: 'Hoisin Sauce', viName: 'Tương đen Hoisin', ratio: '1:1', viRatio: '1:1', bestFor: 'Glazes & noodle stir-fries', viBestFor: 'Món xào mì & đồ nướng', note: 'Slightly sweeter and spiced; reduce added sugar in the dish.', viNote: 'Vị ngọt và thơm mùi ngũ vị hơn một chút, nên giảm bớt đường.' },
    { slug: 'soy-sauce', name: 'Soy Sauce + Honey/Sugar', viName: 'Nước tương + Đường/Mật ong', ratio: '1 tbsp soy + 1 tsp sugar', viRatio: '1 nước tương + 1/3 đường', bestFor: 'Quick vegetable stir-fries', viBestFor: 'Rau xào nhanh', note: 'Thicken with a pinch of cornstarch if glaze consistency is desired.', viNote: 'Có thể pha thêm chút bột bắp nếu cần độ sánh bóng.' },
  ],
  lemon: [
    { slug: 'lime', name: 'Fresh Lime', viName: 'Chanh xanh tươi', ratio: '1:1', viRatio: '1:1', bestFor: 'Dressings, seafood & soups', viBestFor: 'Nước chấm, hải sản & canh', note: 'Slightly sharper floral acidity; works seamlessly across savory dishes.', viNote: 'Hương thơm thanh sắc nét hơn một chút, thay thế hoàn hảo.' },
    { slug: 'white-wine-vinegar', name: 'White Wine Vinegar', viName: 'Giấm rượu trắng / Giấm táo', ratio: '1/2 amount', viRatio: '1/2 lượng nước cốt', bestFor: 'Deglazing & vinaigrettes', viBestFor: 'Sốt trộn & khử mùi chảo', note: 'Higher acidity than citrus—start with half the amount.', viNote: 'Độ chua gắt hơn chanh tươi nên chỉ dùng khoảng một nửa lượng.' },
  ],
  lime: [
    { slug: 'lemon', name: 'Fresh Lemon', viName: 'Chanh vàng tươi', ratio: '1:1', viRatio: '1:1', bestFor: 'Fish, salads & drinks', viBestFor: 'Cá, salad & pha chế', note: 'Bright, mellow citrus acidity very close to fresh lime.', viNote: 'Độ chua dịu và thơm mát, dùng thay thế trực tiếp 1:1.' },
    { slug: 'rice-vinegar', name: 'Rice Vinegar', viName: 'Giấm gạo', ratio: '1/2–3/4 amount', viRatio: '2/3 lượng nước cốt', bestFor: 'Asian dressings & pickles', viBestFor: 'Nước mắm chua ngọt & đồ chua', note: 'Delivers gentle acidity suited for Vietnamese and Japanese flavors.', viNote: 'Vị chua thanh dịu rất hợp pha nước chấm hoặc trộn gỏi.' },
  ],
  lemongrass: [
    { slug: 'lemon', name: 'Lemon Zest', viName: 'Vỏ chanh vàng bào', ratio: '1 tsp zest per stalk', viRatio: '1 muỗng cà phê vỏ / 1 cây sả', bestFor: 'Marinades & soups', viBestFor: 'Ướp thịt & nước dùng', note: 'Captures the bright citrus perfume of lemongrass without woody fiber.', viNote: 'Tái hiện hương thơm cam chanh tươi mát gần nhất với sả.' },
    { slug: 'ginger', name: 'Fresh Ginger', viName: 'Gừng tươi', ratio: '1:1', viRatio: '1:1', bestFor: 'Stir-fries & broths', viBestFor: 'Món xào & nước hầm', note: 'Brings warm, peppery aromatic lift to savory Asian dishes.', viNote: 'Tạo độ ấm thơm cay nhẹ khử mùi rất hiệu quả.' },
  ],
  ginger: [
    { slug: 'galangal', name: 'Galangal', viName: 'Riềng tươi', ratio: '1:1', viRatio: '1:1', bestFor: 'Curries & Thai/Viet soups', viBestFor: 'Cà ri, lẩu Thái & món kho', note: 'More piney and peppery than ginger; slice thinly or pound well.', viNote: 'Vị cay nồng và thơm đất hơn gừng, rất hợp món kho và cà ri.' },
    { slug: 'allspice', name: 'Cinnamon + Allspice (pinch)', viName: 'Quế / Tiêu Jamaica', ratio: '1/4 tsp ground', viRatio: '1/4 lượng', bestFor: 'Sweet baking', viBestFor: 'Làm bánh ngọt', note: 'Warm spice profile for cakes and cookies when fresh ginger is absent.', viNote: 'Tạo hương ấm cay dịu cho các món bánh nướng.' },
  ],
  garlic: [
    { slug: 'shallots', name: 'Shallots', viName: 'Hành tím', ratio: '1 tbsp minced per clove', viRatio: '1 muỗng băm / 1 tép tỏi', bestFor: 'Sautéing & sauces', viBestFor: 'Phi thơm & làm sốt', note: 'Delivers gentle sweet-savory allium aroma without sharp bite.', viNote: 'Hương thơm dịu ngọt hơn tỏi, phi lên cực kỳ dậy mùi.' },
    { slug: 'garlic-powder', name: 'Garlic Powder', viName: 'Bột tỏi', ratio: '1/8 tsp per clove', viRatio: '1/8 muỗng cà phê / 1 tép', bestFor: 'Dry rubs & marinades', viBestFor: 'Ướp khô & đồ nướng', note: 'Distributes evenly without burning on the grill.', viNote: 'Thấm đều vào thịt nướng mà không bị cháy khét như tỏi tươi.' },
  ],
  onion: [
    { slug: 'shallots', name: 'Shallots', viName: 'Hành tím', ratio: '2–3 shallots per onion', viRatio: '2–3 củ / 1 củ hành tây', bestFor: 'Sauces, braises & salads', viBestFor: 'Sốt, kho & trộn gỏi', note: 'Finer texture and sweeter flavor that melts cleanly into sauces.', viNote: 'Thịt hành mềm và vị ngọt thanh hơn hành tây.' },
    { slug: 'leek', name: 'Leeks (white & light green)', viName: 'Tỏi tây (Poa-rô)', ratio: '1:1', viRatio: '1:1', bestFor: 'Soups & stews', viBestFor: 'Súp & món hầm', note: 'Rinse carefully between layers before slicing.', viNote: 'Vị ngọt dịu rất hợp nấu súp kem hoặc hầm.' },
    { slug: 'spring-onions', name: 'Spring Onions', viName: 'Hành lá', ratio: '1/2 cup per small onion', viRatio: '1/2 chén / 1 củ nhỏ', bestFor: 'Quick stir-fries & garnishes', viBestFor: 'Món xào nhanh & trang trí', note: 'Use white bases for sautéing and green tops for finishing.', viNote: 'Dùng phần đầu trắng để phi thơm và phần lá để rắc mặt.' },
  ],
  cornstarch: [
    { slug: 'plain-flour', name: 'All-Purpose Flour', viName: 'Bột mì đa dụng', ratio: '2 tbsp flour per 1 tbsp', viRatio: 'Gấp đôi lượng bột bắp', bestFor: 'Gravies & stews', viBestFor: 'Sốt sánh & món hầm', note: 'Simmer slightly longer to cook off raw flour taste; yields an opaque sauce.', viNote: 'Cần đun sôi kỹ thêm vài phút để hết mùi bột sống.' },
    { slug: 'tapioca', name: 'Tapioca / Potato Starch', viName: 'Bột năng / Bột khoai tây', ratio: '1:1', viRatio: '1:1', bestFor: 'Crispy frying & glossy sauces', viBestFor: 'Chiên giòn & sốt sánh bóng', note: 'Produces a clear, glossy finish identical to cornstarch.', viNote: 'Tạo độ sánh trong bóng và lớp vỏ chiên giòn tương đương 1:1.' },
  ],
  'plain-flour': [
    { slug: 'bread-flour', name: 'Bread Flour', viName: 'Bột mì số 13 (Bread Flour)', ratio: '1:1', viRatio: '1:1', bestFor: 'Chewy breads & pizza dough', viBestFor: 'Bánh mì & đế Pizza', note: 'Higher protein creates stronger gluten chew.', viNote: 'Hàm lượng protein cao giúp cốt bánh dai ngon hơn.' },
    { slug: 'rice-flour', name: 'Rice Flour + Cornstarch', viName: 'Bột gạo + Bột bắp', ratio: '3/4 cup per 1 cup', viRatio: '3/4 lượng bột mì', bestFor: 'Crispy batters & gluten-free', viBestFor: 'Bột chiên giòn & không Gluten', note: 'Creates an extra-crispy crust on fried fish, tofu, or tempura.', viNote: 'Cho lớp vỏ chiên giòn rụm lâu ỉu và không chứa gluten.' },
  ],
  'brown-sugar': [
    { slug: 'caster-sugar', name: 'White Sugar + Molasses', viName: 'Đường trắng + Mật mía', ratio: '1 cup sugar + 1 tbsp molasses', viRatio: '1:1 + chút mật mía', bestFor: 'Chewy cookies & glazes', viBestFor: 'Bánh quy mềm & sốt kho', note: 'Plain white sugar also works 1:1 with slightly crisper results.', viNote: 'Có thể dùng đường trắng 1:1 nếu không cần độ ẩm caramen.' },
    { slug: 'honey', name: 'Honey or Maple Syrup', viName: 'Mật ong / Đường thốt nốt', ratio: '3/4 amount', viRatio: '3/4 lượng đường', bestFor: 'Marinades & dressings', viBestFor: 'Ướp nướng & nước sốt', note: 'Reduce other liquids slightly in baking recipes.', viNote: 'Tạo màu cánh gián bóng đẹp khi ướp thịt nướng.' },
  ],
  honey: [
    { slug: 'maple-syrup', name: 'Maple Syrup', viName: 'Siro cây phong', ratio: '1:1', viRatio: '1:1', bestFor: 'Vegan baking, pancakes & glazes', viBestFor: 'Món chay, bánh kếp & sốt nướng', note: 'Pure plant-based liquid sweetener with subtle woody caramel flavor.', viNote: 'Chất tạo ngọt thuần chay có hương thơm caramen thanh nhẹ.' },
    { slug: 'brown-sugar', name: 'Brown Sugar + Water', viName: 'Đường nâu hòa tan', ratio: '1.25 cups sugar + 1/4 water', viRatio: '1:1 kèm chút nước ấm', bestFor: 'Marinades & sauces', viBestFor: 'Nước ướp & món kho', note: 'Dissolve before mixing into cold dressings.', viNote: 'Hòa tan trước với chút nước ấm để dễ trộn đều.' },
  ],
  'coconut-milk': [
    { slug: 'heavy-cream', name: 'Heavy Cream', viName: 'Kem tươi Heavy Cream', ratio: '1:1', viRatio: '1:1', bestFor: 'Rich curries & bisques', viBestFor: 'Cà ri & súp kem béo', note: 'Matches velvety texture and fat content without coconut aroma.', viNote: 'Đạt độ béo mịn tương đương nhưng không có mùi dừa.' },
    { slug: 'oat-milk', name: 'Oat Milk / Soy Milk + Oil', viName: 'Sữa hạt + 1 chút dầu', ratio: '1:1', viRatio: '1:1', bestFor: 'Lighter vegan soups', viBestFor: 'Súp & món chay thanh nhẹ', note: 'Stir in a teaspoon of coconut or olive oil to restore richness.', viNote: 'Thêm một chút dầu thực vật để bù độ béo ngậy.' },
  ],
  'chicken-stock': [
    { slug: 'vegetable-stock', name: 'Vegetable Stock', viName: 'Nước dùng rau củ', ratio: '1:1', viRatio: '1:1', bestFor: 'Soups, risottos & vegetarian', viBestFor: 'Súp, cơm Ý & món chay', note: 'Clean herbal sweetness; add a pinch more salt if needed.', viNote: 'Vị thanh ngọt nhẹ, thích hợp cho cả món mặn lẫn món chay.' },
    { slug: 'miso', name: 'Miso Paste + Hot Water', viName: 'Tương Miso pha nước nóng', ratio: '1 tbsp per 250 ml', viRatio: '1 muỗng canh / 250 ml nước', bestFor: 'Instant savory broth', viBestFor: 'Nước dùng nấu nhanh', note: 'Dissolves immediately into deep umami broth.', viNote: 'Tạo nước dùng đậm đà vị ngọt tự nhiên chỉ trong vài giây.' },
  ],
  tofu: [
    { slug: 'paneer', name: 'Paneer Cheese', viName: 'Phô mai tươi Paneer', ratio: '1:1', viRatio: '1:1', bestFor: 'Curries & pan-frying', viBestFor: 'Cà ri & áp chảo', note: 'Holds cube shape without melting, similar to firm tofu.', viNote: 'Giữ nguyên khối khi nấu nóng hoặc áp chảo giống đậu hũ cứng.' },
    { slug: 'chickpeas', name: 'Cooked Chickpeas', viName: 'Đậu gà nấu chín', ratio: '1:1', viRatio: '1:1', bestFor: 'Salads, curries & bowls', viBestFor: 'Salad, cà ri & cơm trộn', note: 'Plant-based protein with nutty bite.', viNote: 'Bổ sung đạm thực vật bùi ngon.' },
    { slug: 'chicken-breast', name: 'Diced Chicken Breast', viName: 'Ức gà cắt khối', ratio: '1:1', viRatio: '1:1', bestFor: 'Stir-fries (non-vegan)', viBestFor: 'Món xào (không ăn chay)', note: 'Takes marinades cleanly just like pressed tofu.', viNote: 'Thấm gia vị nhanh tương tự đậu hũ áp chảo.' },
  ],
  chicken: [
    { slug: 'turkey-breast', name: 'Turkey Breast', viName: 'Thịt ức gà tây', ratio: '1:1', viRatio: '1:1', bestFor: 'Roasting, grilling & stir-fries', viBestFor: 'Nướng & áp chảo', note: 'Lean poultry with nearly identical flavor; watch cooking time so it stays juicy.', viNote: 'Thịt nạc tương đương thịt gà; tránh nấu quá lâu để khỏi khô.' },
    { slug: 'tofu', name: 'Extra-Firm Tofu', viName: 'Đậu hũ cứng áp chảo', ratio: '1:1', viRatio: '1:1', bestFor: 'Vegan stir-fries & curries', viBestFor: 'Món xào & cà ri chay', note: 'Press water out for 15 minutes and sear golden so it absorbs sauces.', viNote: 'Ép ráo nước rồi áp chảo vàng cạnh để hút sốt đậm đà.' },
    { slug: 'pork', name: 'Lean Pork Tenderloin', viName: 'Thịt thăn heo', ratio: '1:1', viRatio: '1:1', bestFor: 'Stir-fries & skewers', viBestFor: 'Món xào & thịt xiên nướng', note: 'Slices thinly and cooks at the same speed as chicken breast.', viNote: 'Thái lát mỏng nấu chín nhanh tương đương thịt ức gà.' },
  ],
  beef: [
    { slug: 'pork', name: 'Pork Shoulder / Tenderloin', viName: 'Thịt nạc vai / Thăn heo', ratio: '1:1', viRatio: '1:1', bestFor: 'Stir-fries & braises', viBestFor: 'Món xào & món kho', note: 'Pork shoulder mimics beef chuck tenderness in slow braises.', viNote: 'Nạc vai heo cho độ mềm mọng tương tự khi kho hoặc hầm.' },
    { slug: 'lamb', name: 'Lamb Shoulder / Mince', viName: 'Thịt cừu', ratio: '1:1', viRatio: '1:1', bestFor: 'Hearty stews & kebabs', viBestFor: 'Món hầm & thịt nướng', note: 'Rich red meat profile suited to warm spices and garlic.', viNote: 'Vị thịt đỏ đậm đà rất hợp tỏi và gia vị ấm.' },
    { slug: 'mushrooms', name: 'Portobello / King Oyster Mushrooms', viName: 'Nấm Portobello / Nấm đùi gà', ratio: '1:1', viRatio: '1:1', bestFor: 'Plant-based stir-fries & stews', viBestFor: 'Món xào & hầm thuần chay', note: 'Meaty bite and savory umami replace beef texture cleanly.', viNote: 'Kết cấu dai giòn và vị ngọt umami thay thế thịt đỏ rất tốt.' },
  ],
  salmon: [
    { slug: 'trout', name: 'Rainbow Trout', viName: 'Cá hồi vân (Trout)', ratio: '1:1', viRatio: '1:1', bestFor: 'Baking & pan-searing', viBestFor: 'Áp chảo & nướng lò', note: 'Same delicate pink flake and buttery richness.', viNote: 'Thớ thịt hồng béo mềm gần như giống hệt cá hồi.' },
    { slug: 'mackerel', name: 'Mackerel', viName: 'Cá thu / Cá nục', ratio: '1:1', viRatio: '1:1', bestFor: 'Grilling & teriyaki glazes', viBestFor: 'Nướng & sốt Teriyaki', note: 'Omega-rich oily fish that pairs beautifully with ginger and soy.', viNote: 'Giàu chất béo tốt, rất hợp kho hoặc nướng cùng gừng và xì dầu.' },
    { slug: 'cod', name: 'Cod or Sea Bass', viName: 'Cá tuyết / Cá chẽm', ratio: '1:1', viRatio: '1:1', bestFor: 'Poaching & light pan-frying', viBestFor: 'Hấp & áp chảo thanh nhẹ', note: 'Milder white fish; add a drizzle of olive oil or butter for richness.', viNote: 'Thịt trắng thanh ngọt, nên thêm chút bơ hoặc dầu ô liu.' },
  ],
  prawns: [
    { slug: 'squid', name: 'Squid Rings', viName: 'Mực tươi cắt khoanh', ratio: '1:1', viRatio: '1:1', bestFor: 'Quick stir-fries & grilling', viBestFor: 'Xào nhanh & nướng', note: 'Cook briskly for 1–2 minutes to keep tender.', viNote: 'Xào nhanh lửa lớn trong 1–2 phút để mực giữ độ giòn ngọt.' },
    { slug: 'scallops', name: 'Scallops', viName: 'Cồi sò điệp', ratio: '1:1', viRatio: '1:1', bestFor: 'Searing & pasta', viBestFor: 'Áp chảo & mì Ý', note: 'Sweet, briny seafood swap with tender bite.', viNote: 'Vị ngọt thanh tự nhiên rất hợp sốt bơ tỏi.' },
  ],
  coriander: [
    { slug: 'parsley', name: 'Flat-Leaf Parsley', viName: 'Mùi tây lá phẳng', ratio: '1:1', viRatio: '1:1', bestFor: 'Garnishes & salsas', viBestFor: 'Trang trí & sốt trộn', note: 'Ideal for anyone sensitive to cilantro; clean green brightness.', viNote: 'Lựa chọn tuyệt vời cho người không ăn được mùi nồng của ngò rí.' },
    { slug: 'basil', name: 'Thai Basil or Mint', viName: 'Húng quế hoặc Bạc hà', ratio: '1:1', viRatio: '1:1', bestFor: 'Vietnamese & Thai bowls', viBestFor: 'Phở, bún & gỏi cuốn', note: 'Maintains crisp herbal freshness in noodle soups and rolls.', viNote: 'Giữ trọn hương thảo mộc tươi mát đặc trưng của món Việt.' },
  ],
  cumin: [
    { slug: 'coriander', name: 'Ground Coriander', viName: 'Bột hạt ngò', ratio: '1:1', viRatio: '1:1', bestFor: 'Curries & roasted veggies', viBestFor: 'Cà ri & rau củ nướng', note: 'Milder warm citrus note without earthiness.', viNote: 'Hương ấm dịu nhẹ pha chút cam chanh thanh hơn.' },
    { slug: 'garam-masala', name: 'Garam Masala / Curry Powder', viName: 'Bột Garam Masala / Cà ri', ratio: '1:1', viRatio: '1:1', bestFor: 'Indian & stewed dishes', viBestFor: 'Món Ấn & hầm', note: 'Already contains cumin blended with aromatic warm spices.', viNote: 'Đã có sẵn hương thì là Ai Cập hòa quyện cùng quế, hồi.' },
  ],
  cinnamon: [
    { slug: 'nutmeg', name: 'Ground Nutmeg', viName: 'Nhục đậu khấu', ratio: '1/4 amount', viRatio: '1/4 lượng quế', bestFor: 'Baking & creamy sauces', viBestFor: 'Làm bánh & sốt kem', note: 'Pungent warm sweetness—use sparingly.', viNote: 'Mùi thơm nồng ấm đặc trưng, chỉ cần dùng lượng nhỏ.' },
    { slug: 'allspice', name: 'Allspice / Five-Spice', viName: 'Ngũ vị hương / Allspice', ratio: '1/2 amount', viRatio: '1/2 lượng quế', bestFor: 'Savory braises & spiced cakes', viBestFor: 'Món kho & bánh gia vị', note: 'Combines cinnamon, clove, and nutmeg notes in one spice.', viNote: 'Hội tụ hương quế, hồi và đinh hương trong một loại gia vị.' },
  ],
};

const FAMILY_META: Record<string, { labelEn: string; labelVi: string; defaultRatioEn: string; defaultRatioVi: string; noteEn: string; noteVi: string }> = {
  'solid-fat': { labelEn: 'Cooking Fat & Butter', labelVi: 'Chất béo rắn & Bơ', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Similar richness and melting behavior for sautéing or baking.', noteVi: 'Độ béo và khả năng chịu nhiệt tương đồng khi áp chảo hoặc làm bánh.' },
  'liquid-oil': { labelEn: 'Cooking Oil', labelVi: 'Dầu ăn nấu nướng', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Swaps cleanly for pan-searing, roasting, and dressings.', noteVi: 'Thay thế linh hoạt khi chiên xào, nướng lò và trộn salad.' },
  'creamy-dairy': { labelEn: 'Milk & Cream Base', labelVi: 'Sữa & Kem lỏng', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Provides comparable creaminess and liquid balance.', noteVi: 'Giữ độ sánh béo và cân bằng lượng chất lỏng tương đương.' },
  'soft-cheese': { labelEn: 'Soft & Melting Cheese', labelVi: 'Phô mai mềm / tan chảy', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Melts cleanly with mild creamy flavor.', noteVi: 'Độ tan chảy và vị béo dịu gần giống nhau.' },
  'aged-cheese': { labelEn: 'Aged Savory Cheese', labelVi: 'Phô mai ủ vị đậm', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Delivers nutty, salty umami depth for grating or sauces.', noteVi: 'Tạo hậu vị mặn béo umami đậm đà cho món mì hoặc nướng.' },
  'vinegar-acid': { labelEn: 'Culinary Vinegar', labelVi: 'Giấm tạo chua', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Balances richness with crisp acidity.', noteVi: 'Cân bằng độ béo bằng vị chua thanh tự nhiên.' },
  'citrus-acid': { labelEn: 'Fresh Citrus', labelVi: 'Trái cây họ chanh cam', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Brightens broths, marinades, and fresh dressings.', noteVi: 'Tạo độ chua tươi mát và hương tinh dầu thanh khiết.' },
  'umami-sauce': { labelEn: 'Savory Umami Sauce', labelVi: 'Nước sốt đậm vị Umami', defaultRatioEn: '1:1 (adjust salt)', defaultRatioVi: '1:1 (gia giảm độ mặn)', noteEn: 'Builds savory depth across stir-fries, broths, and marinades.', noteVi: 'Bổ sung vị đậm đà umami cho món xào, nước dùng và ướp.' },
  'sweetener-liquid': { labelEn: 'Liquid Sweetener', labelVi: 'Chất tạo ngọt lỏng', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Dissolves smoothly in marinades, drinks, and glazes.', noteVi: 'Hòa tan nhanh trong nước ướp, pha chế và sốt sánh.' },
  'sweetener-dry': { labelEn: 'Granulated Sweetener', labelVi: 'Đường & chất tạo ngọt khô', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Provides balanced sweetness and browning.', noteVi: 'Tạo độ ngọt thanh và màu caramen vàng đẹp.' },
  'thickener-starch': { labelEn: 'Cooking Starch', labelVi: 'Tinh bột tạo sánh', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Mix with cold water first for smooth sauce thickening.', noteVi: 'Hòa tan với nước lạnh trước khi cho vào để tạo độ sánh mịn.' },
  'flour-grain': { labelEn: 'Baking Flour & Meal', labelVi: 'Bột & Ngũ cốc nền', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Provides comparable structure in batters and doughs.', noteVi: 'Tạo kết cấu khung bột tương đương khi chiên hoặc nướng.' },
  'chili-pepper': { labelEn: 'Heat & Chili Spice', labelVi: 'Gia vị cay & Ớt', defaultRatioEn: 'Adjust to heat', defaultRatioVi: 'Điều chỉnh theo độ cay', noteEn: 'Replaces warmth and vibrancy; taste gradually as heat varies.', noteVi: 'Thay thế vị cay ấm; thêm từ từ tùy khẩu vị ăn cay.' },
  'warm-spice': { labelEn: 'Warm Aromatic Spice', labelVi: 'Gia vị thảo mộc ấm', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Adds fragrant warmth to stews, curries, and pastries.', noteVi: 'Mang lại tầng hương thơm ấm nồng cho món hầm và cà ri.' },
  'woody-herb': { labelEn: 'Woody Aromatic Herb', labelVi: 'Thảo mộc thân gỗ', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Stands up to long simmering and roasting.', noteVi: 'Chịu nhiệt tốt khi hầm lâu hoặc nướng lò.' },
  'fresh-herb': { labelEn: 'Fresh Tender Herb', labelVi: 'Rau thơm tươi', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Add at the end of cooking to keep vibrant aroma.', noteVi: 'Thêm vào lúc cuối để giữ hương thơm tươi mát.' },
  allium: { labelEn: 'Allium Aromatic', labelVi: 'Nhóm hành tỏi thơm', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Forms the savory aromatic foundation of countless dishes.', noteVi: 'Tạo nền hương phi thơm cho đa số món mặn.' },
  shellfish: { labelEn: 'Shellfish & Seafood', labelVi: 'Hải sản vỏ & mực', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Cooks quickly with sweet briny seafood flavor.', noteVi: 'Chín nhanh và giữ độ giòn ngọt đặc trưng của hải sản.' },
  'fatty-fish': { labelEn: 'Rich / Oily Fish', labelVi: 'Cá béo giàu Omega', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Holds up cleanly to grilling, roasting, and rich glazes.', noteVi: 'Thịt cá béo mềm, hợp nướng lò hoặc áp chảo sốt đậm.' },
  'white-fish': { labelEn: 'Flaky White Fish', labelVi: 'Cá thịt trắng mềm', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Mild, delicate fillet suited for steaming, poaching, or frying.', noteVi: 'Thớ cá trắng thanh ngọt, dễ chế biến hấp, kho hoặc chiên.' },
  poultry: { labelEn: 'Lean Poultry', labelVi: 'Thịt gia cầm', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Absorbs marinades readily and cooks evenly.', noteVi: 'Dễ thấm gia vị ướp và chín đều.' },
  'red-meat': { labelEn: 'Savory Red Meat', labelVi: 'Thịt đỏ đậm vị', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Suited for hearty stews, roasting, or high-heat stir-frying.', noteVi: 'Phù hợp cho các món hầm đậm đà, nướng hoặc xào lửa lớn.' },
  'plant-protein': { labelEn: 'Plant Protein', labelVi: 'Đạm thực vật', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Wholesome meatless protein swap for bowls, curries, and stir-fries.', noteVi: 'Nguồn đạm thực vật lành mạnh thay thế thịt trong món chay/mặn.' },
  pasta: { labelEn: 'Italian Pasta', labelVi: 'Mì Ý & Nui', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Swap shapes cleanly based on sauce thickness.', noteVi: 'Có thể đổi hình dáng mì theo độ sánh của sốt.' },
  'asian-noodle': { labelEn: 'Asian Noodles', labelVi: 'Bún, Phở & Mì Á', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Pairs well with both broths and wok-tossed sauces.', noteVi: 'Phù hợp cho cả món nước dùng lẫn món xào.' },
  'rice-grain': { labelEn: 'Rice & Grains', labelVi: 'Gạo & Ngũ cốc hạt', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Adjust simmering liquid slightly by grain variety.', noteVi: 'Điều chỉnh nhẹ lượng nước nấu tùy theo loại hạt.' },
  mushroom: { labelEn: 'Culinary Mushroom', labelVi: 'Nấm ẩm thực', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Adds meaty texture and natural savory umami.', noteVi: 'Bổ sung kết cấu dai sần sật và vị ngọt umami tự nhiên.' },
  'root-veg': { labelEn: 'Root Vegetable', labelVi: 'Củ quả nền', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Great for roasting, mashing, and hearty soups.', noteVi: 'Hợp để hầm canh, nướng lò hoặc nghiền mịn.' },
  'green-veg': { labelEn: 'Fresh Green Vegetable', labelVi: 'Rau xanh tươi', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Crisp, nutrient-dense addition for stir-fries and sides.', noteVi: 'Giữ độ giòn ngọt tự nhiên và bổ sung chất xơ.' },
  'nut-seed': { labelEn: 'Nuts & Seeds', labelVi: 'Hạt dinh dưỡng', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Toast lightly before using for deeper crunch and aroma.', noteVi: 'Rang sơ trước khi dùng để tăng độ giòn thơm bùi.' },
  'stock-broth': { labelEn: 'Broth & Stock Base', labelVi: 'Nước dùng nền', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Forms the liquid backbone of soups, risottos, and braises.', noteVi: 'Tạo vị ngọt thanh tự nhiên cho món canh, súp và sốt.' },
  fruit: { labelEn: 'Fresh Fruit', labelVi: 'Trái cây tươi', defaultRatioEn: '1:1', defaultRatioVi: '1:1', noteEn: 'Adds natural sweetness and bright acidity.', noteVi: 'Tạo vị ngọt tự nhiên và hương thơm tươi mát.' },
};

export function getFamilyLabel(family: string, locale: string): string {
  const meta = FAMILY_META[family];
  if (!meta) return locale === 'vi' ? 'Nguyên liệu bếp' : 'Culinary Staple';
  return locale === 'vi' ? meta.labelVi : meta.labelEn;
}

export function getCuratedRules(slug: string): CuratedSwapRule[] {
  if (CURATED_SWAPS[slug]) return CURATED_SWAPS[slug];
  for (const [key, list] of Object.entries(CURATED_SWAPS)) {
    if (slug.includes(key) || key.includes(slug)) {
      return list;
    }
  }
  return [];
}

export function buildFamilyFallbackMeta(family: string) {
  return (
    FAMILY_META[family] || {
      labelEn: 'Similar Ingredient',
      labelVi: 'Nguyên liệu tương đồng',
      defaultRatioEn: '1:1',
      defaultRatioVi: '1:1',
      noteEn: 'Similar culinary function and flavor profile in home cooking.',
      noteVi: 'Có vai trò và hương vị gần giống nhau khi chế biến món ăn.',
    }
  );
}
