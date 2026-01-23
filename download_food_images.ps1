
$destDir = "d:\NutriTrack\frontend\public\food-images"
if (-not (Test-Path -Path $destDir)) {
    New-Item -ItemType Directory -Path $destDir | Out-Null
    Write-Host "Created directory: $destDir"
}

$foods = @{
    "chia_pudding.jpg" = "Chia Seed Pudding food dessert"
    "steel_cut_oats.jpg" = "Steel Cut Oats with Flax"
    "turkey_burrito.jpg" = "Egg and Turkey Bacon Burrito"
    "spinach_frittata.jpg" = "Egg White Spinach Frittata"
    "avocado_toast.jpg" = "Avocado Toast with Egg"
    "parfait.jpg" = "Greek Yogurt Parfait"
    "protein_pancakes.jpg" = "Blueberry Protein Pancakes"
    "mushroom_omelette.jpg" = "Mushroom Omelette"
    "overnight_oats.jpg" = "Overnight Oats with Berries"
    "salmon_bagel.jpg" = "Smoked Salmon Bagel"
    "tofu_scramble.jpg" = "Tofu Scramble"
    "acai_bowl.jpg" = "Acai Bowl"
    "quinoa_bowl.jpg" = "Breakfast Quinoa Bowl"
    "caesar_salad.jpg" = "Grilled Chicken Caesar Salad"
    "vegetable_soup.jpg" = "Barley and Vegetable Soup"
    "beef_burrito_bowl.jpg" = "Beef Burrito Bowl"
    "tuna_wrap.jpg" = "Tuna Lettuce Wraps"
    "quinoa_salad.jpg" = "Quinoa Chickpea Salad"
    "lentil_soup.jpg" = "Lentil Soup"
    "turkey_wrap.jpg" = "Turkey and Cheese Wrap"
    "poke_bowl.jpg" = "Tuna Poke Bowl"
    "stuffed_peppers.jpg" = "Stuffed Bell Peppers"
    "caprese_salad.jpg" = "Caprese Salad"
    "bean_burger.jpg" = "Spicy Black Bean Burger"
    "sushi_roll.jpg" = "Sushi Roll California"
    "pesto_sandwich.jpg" = "Chicken Pesto Sandwich"
    "grilled_chicken.jpg" = "Lemon Herb Grilled Chicken"
    "mackerel.jpg" = "Baked Mackerel"
    "carbonara.jpg" = "Spaghetti Carbonara"
    "zucchini_noodles.jpg" = "Zucchini Noodles with Shrimp"
    "tofu_stirfry.jpg" = "Tofu and Broccoli Stir-fry"
    "grilled_salmon.jpg" = "Grilled Salmon"
    "steak_asparagus.jpg" = "Lean Beef Steak and Asparagus"
    "tikka_masala.jpg" = "Chicken Tikka Masala"
    "bean_tacos.jpg" = "Sweet Potato and Black Bean Tacos"
    "eggplant_parmesan.jpg" = "Eggplant Parmesan"
    "shrimp_stirfry.jpg" = "Shrimp Stir Fry"
    "shepherds_pie.jpg" = "Lentil Shepherds Pie"
    "meatballs.jpg" = "Turkey Meatballs and Zoodles"
    "miso_cod.jpg" = "Miso Glazed Cod"
    "quinoa_peppers.jpg" = "Quinoa Stuffed Peppers"
    "almonds.jpg" = "Handful of Almonds"
    "edamame.jpg" = "Edamame"
    "yogurt_honey.jpg" = "Greek Yogurt and Honey"
    "celery_pb.jpg" = "Celery and Peanut Butter"
    "protein_shake.jpg" = "Protein Shake"
    "apple.jpg" = "Red Apple fruit"
    "cottage_cheese.jpg" = "Cottage Cheese with Pineapple"
    "boiled_eggs.jpg" = "Hard Boiled Eggs"
    "dark_chocolate.jpg" = "Dark Chocolate Squares"
    "carrots_hummus.jpg" = "Carrot Sticks and Hummus"
    "trail_mix.jpg" = "Trail Mix"
    "rice_cakes.jpg" = "Rice Cakes with Avocado"
}

foreach ($key in $foods.Keys) {
    $filePath = Join-Path $destDir $key
    if (-not (Test-Path $filePath)) {
        $query = $foods[$key]
        $url = "https://tse1.mm.bing.net/th?q=$([Uri]::EscapeDataString($query))&w=600&h=450&c=7&rs=1"
        try {
            Write-Host "Downloading $key..."
            # Try curl.exe first (faster)
            if (Get-Command curl.exe -ErrorAction SilentlyContinue) {
                curl.exe -L -o "$filePath" -A "Mozilla/5.0" "$url"
            } else {
                # Fallback to BitsTransfer (background intelligent transfer)
                Start-BitsTransfer -Source $url -Destination $filePath
            }
        } catch {
            Write-Host "Failed to download $key"
        }
    } else {
        Write-Host "Skipping $key (Exists)"
    }
}
Write-Host "Done."
