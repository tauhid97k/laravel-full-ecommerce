<?php

namespace Database\Seeders;

use App\Models\Blog;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BlogSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Get the first user as author (or create one if none exists)
        $author = User::first();
        if (!$author) {
            $author = User::factory()->create([
                'name' => 'Wine Expert',
                'email' => 'expert@wineshop.test',
            ]);
        }

        $blogs = [
            [
                'title' => 'The Art of Wine Tasting: A Beginner\'s Guide',
                'excerpt' => 'Discover the fundamentals of wine tasting and learn how to appreciate the complex flavors and aromas of fine wines.',
                'content' => '<h2>Introduction to Wine Tasting</h2><p>Wine tasting is an art form that combines sensory perception with knowledge and experience. Whether you\'re a complete novice or looking to refine your skills, understanding the basics of wine tasting will enhance your appreciation of this ancient beverage.</p><h2>The Five S\'s of Wine Tasting</h2><p>Professional wine tasters follow a systematic approach known as the Five S\'s:</p><ol><li><strong>See:</strong> Observe the wine\'s color, clarity, and viscosity</li><li><strong>Swirl:</strong> Aerate the wine to release its aromas</li><li><strong>Sniff:</strong> Identify the wine\'s bouquet and primary aromas</li><li><strong>Sip:</strong> Taste the wine and let it coat your palate</li><li><strong>Savor:</strong> Evaluate the finish and aftertaste</li></ol><h2>Understanding Wine Characteristics</h2><p>Each wine has unique characteristics that tell a story about its origin, grape variety, and production methods. Learning to identify these elements will deepen your wine appreciation journey.</p>',
                'status' => 'published',
                'is_featured' => true,
                'published_at' => now()->subDays(5),
                'meta_title' => 'Wine Tasting Guide for Beginners | Wine Shop Blog',
                'meta_description' => 'Learn the fundamentals of wine tasting with our comprehensive beginner\'s guide. Discover techniques, terminology, and tips from wine experts.',
                'meta_keywords' => 'wine tasting, beginner guide, wine appreciation, wine education',
            ],
            [
                'title' => 'Exploring Kenyan Wine Regions: A Journey Through Local Terroir',
                'excerpt' => 'Kenya\'s unique climate and geography create distinctive wine characteristics. Explore the emerging wine regions and their signature styles.',
                'content' => '<h2>Kenya\'s Wine Landscape</h2><p>While Kenya may not be the first country that comes to mind when thinking about wine production, the country\'s diverse climate and high-altitude regions offer unique opportunities for viticulture.</p><h2>Key Wine Regions</h2><h3>Nairobi Highlands</h3><p>The high-altitude regions around Nairobi provide ideal conditions for growing grapes. The cooler temperatures and consistent rainfall create wines with bright acidity and fresh fruit flavors.</p><h3>Rift Valley</h3><p>The Rift Valley\'s volcanic soils and elevation contribute to wines with mineral complexity and structured tannins.</p><h2>Local Grape Varieties</h2><p>Kenyan winemakers are experimenting with both international and indigenous grape varieties, creating a unique wine identity that reflects the country\'s terroir.</p>',
                'status' => 'published',
                'is_featured' => true,
                'published_at' => now()->subDays(3),
                'meta_title' => 'Kenyan Wine Regions Guide | Local Wine Production',
                'meta_description' => 'Discover Kenya\'s emerging wine regions and learn about local terroir, grape varieties, and the unique characteristics of Kenyan wines.',
                'meta_keywords' => 'Kenyan wine, wine regions, terroir, local wine, Kenya viticulture',
            ],
            [
                'title' => 'Food and Wine Pairing: Perfect Matches for Your Next Dinner',
                'excerpt' => 'Master the art of pairing wine with food. Learn which wines complement different cuisines and create memorable dining experiences.',
                'content' => '<h2>The Basics of Food and Wine Pairing</h2><p>Pairing wine with food is both a science and an art. The right combination can elevate both the wine and the dish, creating a harmonious dining experience.</p><h2>Classic Pairing Principles</h2><h3>Complement or Contrast</h3><p>Wines can either complement the flavors in your food (matching intensity) or provide contrast (balancing richness with acidity).</p><h3>Regional Pairings</h3><p>Often, wines from a particular region pair naturally with the local cuisine. This is no coincidence—regional food and wine have evolved together.</p><h2>Popular Pairings</h2><ul><li><strong>Red Wine:</strong> Red meats, rich sauces, aged cheeses</li><li><strong>White Wine:</strong> Seafood, poultry, light pasta dishes</li><li><strong>Rosé:</strong> Salads, grilled vegetables, light appetizers</li><li><strong>Sparkling:</strong> Celebrations, appetizers, desserts</li></ul><h2>Experiment and Enjoy</h2><p>While guidelines are helpful, the best pairing is ultimately what you enjoy. Don\'t be afraid to experiment and discover your own perfect matches!</p>',
                'status' => 'published',
                'is_featured' => false,
                'published_at' => now()->subDays(1),
                'meta_title' => 'Food and Wine Pairing Guide | Perfect Matches',
                'meta_description' => 'Learn how to pair wine with food like a pro. Discover classic pairing principles and create memorable dining experiences.',
                'meta_keywords' => 'wine pairing, food and wine, wine and food matching, dining guide',
            ],
            [
                'title' => 'Understanding Wine Labels: Decoding the Information',
                'excerpt' => 'Wine labels can be confusing. Learn how to read and understand wine labels to make informed purchasing decisions.',
                'content' => '<h2>Reading Wine Labels</h2><p>Wine labels contain a wealth of information, but they can be overwhelming for beginners. Understanding what each element means will help you choose wines that match your preferences.</p><h2>Key Label Elements</h2><h3>Producer Name</h3><p>The winery or producer name is usually prominently displayed. This tells you who made the wine.</p><h3>Vintage Year</h3><p>The year on the label indicates when the grapes were harvested. This is important because weather conditions vary by year, affecting wine quality.</p><h3>Grape Variety or Region</h3><p>Labels may show the grape variety (like Chardonnay or Cabernet Sauvignon) or the region (like Bordeaux or Burgundy).</p><h3>Alcohol Content</h3><p>Expressed as a percentage, alcohol content affects the wine\'s body and flavor intensity.</p><h2>Appellation and Quality Designations</h2><p>Many wine-producing regions have quality designations that indicate the wine meets certain standards. Understanding these can help you identify higher-quality wines.</p>',
                'status' => 'published',
                'is_featured' => false,
                'published_at' => now()->subHours(12),
                'meta_title' => 'How to Read Wine Labels | Wine Label Guide',
                'meta_description' => 'Learn how to read and understand wine labels. Decode the information to make better wine purchasing decisions.',
                'meta_keywords' => 'wine labels, reading wine labels, wine information, wine buying guide',
            ],
            [
                'title' => 'Wine Storage Tips: Keeping Your Collection in Perfect Condition',
                'excerpt' => 'Proper wine storage is essential for preserving quality. Learn the best practices for storing wine at home.',
                'content' => '<h2>Why Proper Storage Matters</h2><p>Wine is a living product that continues to evolve in the bottle. Proper storage conditions are crucial for preserving wine quality and allowing it to age gracefully.</p><h2>Essential Storage Conditions</h2><h3>Temperature</h3><p>Wine should be stored at a consistent temperature, ideally between 12-15°C (54-59°F). Avoid temperature fluctuations, which can damage the wine.</p><h3>Humidity</h3><p>Maintain humidity levels between 60-70% to prevent corks from drying out, which could allow air to enter the bottle.</p><h3>Light</h3><p>Store wine in a dark place. UV light can degrade wine and cause premature aging.</p><h3>Position</h3><p>Store bottles horizontally to keep the cork moist and prevent it from shrinking.</p><h3>Vibration</h3><p>Minimize vibration, as it can disturb the sediment and affect the wine\'s development.</p><h2>Home Storage Solutions</h2><p>While a professional wine cellar is ideal, there are many practical solutions for home storage, from wine refrigerators to dedicated storage areas.</p>',
                'status' => 'published',
                'is_featured' => false,
                'published_at' => now()->subHours(6),
                'meta_title' => 'Wine Storage Guide | How to Store Wine Properly',
                'meta_description' => 'Learn the best practices for storing wine at home. Discover essential storage conditions and solutions for your wine collection.',
                'meta_keywords' => 'wine storage, wine cellar, storing wine, wine preservation',
            ],
            [
                'title' => 'The History of Wine: From Ancient Times to Modern Day',
                'excerpt' => 'Explore the fascinating history of wine, from its origins in ancient civilizations to its role in modern culture and society.',
                'content' => '<h2>Ancient Origins</h2><p>Wine has been an integral part of human civilization for thousands of years. Archaeological evidence suggests that wine production began as early as 6000 BC in the regions of modern-day Georgia and Iran.</p><h2>Wine in Ancient Civilizations</h2><h3>Egyptian Wine Culture</h3><p>The ancient Egyptians were among the first to document wine production, with hieroglyphics showing detailed winemaking processes. Wine was considered a luxury item and was often used in religious ceremonies.</p><h3>Greek and Roman Influence</h3><p>The Greeks and Romans elevated wine to an art form, developing sophisticated viticulture techniques and establishing wine as a central element of their culture and trade.</p><h2>The Spread of Viticulture</h2><p>As civilizations expanded, so did wine production. The Romans spread viticulture throughout Europe, establishing vineyards in regions that remain important wine-producing areas today.</p><h2>Modern Wine Industry</h2><p>Today, wine is produced in nearly every country, with thousands of grape varieties and countless styles. The industry continues to evolve, blending traditional methods with modern technology.</p>',
                'status' => 'published',
                'is_featured' => true,
                'published_at' => now()->subDays(2),
                'meta_title' => 'History of Wine | Ancient to Modern Times',
                'meta_description' => 'Discover the rich history of wine from ancient civilizations to the modern wine industry. Learn about wine\'s cultural significance throughout the ages.',
                'meta_keywords' => 'wine history, ancient wine, wine culture, viticulture history',
            ],
            [
                'title' => 'Red Wine vs White Wine: Understanding the Differences',
                'excerpt' => 'Learn about the key differences between red and white wines, from production methods to flavor profiles and food pairings.',
                'content' => '<h2>Production Methods</h2><p>The primary difference between red and white wine lies in the production process. Red wines are made with the grape skins included during fermentation, while white wines are typically made from pressed juice without the skins.</p><h2>Color and Appearance</h2><p>Red wines get their color from the grape skins, which contain pigments called anthocyanins. White wines, made without skin contact, maintain a lighter, clearer appearance.</p><h2>Flavor Profiles</h2><h3>Red Wines</h3><p>Red wines are generally bolder, with flavors ranging from fruity to earthy. They often have higher tannin levels, which contribute to their structure and aging potential.</p><h3>White Wines</h3><p>White wines tend to be lighter and more refreshing, with flavors that can range from crisp and citrusy to rich and buttery, depending on the grape variety and winemaking style.</p><h2>Food Pairing Considerations</h2><p>While there are no strict rules, red wines often pair well with red meats and hearty dishes, while white wines complement seafood, poultry, and lighter fare. However, personal preference always matters most!</p>',
                'status' => 'published',
                'is_featured' => false,
                'published_at' => now()->subDays(4),
                'meta_title' => 'Red Wine vs White Wine | Key Differences Explained',
                'meta_description' => 'Understand the differences between red and white wines, including production methods, flavor profiles, and food pairing suggestions.',
                'meta_keywords' => 'red wine, white wine, wine differences, wine comparison',
            ],
            [
                'title' => 'Wine Serving Temperature Guide: Getting It Just Right',
                'excerpt' => 'Temperature dramatically affects wine\'s taste. Learn the optimal serving temperatures for different wine types to enhance your tasting experience.',
                'content' => '<h2>Why Temperature Matters</h2><p>Serving wine at the correct temperature is crucial for experiencing its full potential. Too cold, and you\'ll mute the flavors and aromas. Too warm, and the alcohol can become overpowering.</p><h2>Optimal Serving Temperatures</h2><h3>Sparkling Wines</h3><p>Serve sparkling wines, including Champagne and Prosecco, very cold at 6-8°C (43-46°F). The cold temperature helps preserve the bubbles and crispness.</p><h3>Light White Wines</h3><p>Light, crisp white wines like Sauvignon Blanc and Pinot Grigio are best served at 8-10°C (46-50°F).</p><h3>Full-Bodied White Wines</h3><p>Richer white wines such as Chardonnay and Viognier should be served slightly warmer at 10-13°C (50-55°F) to allow their complex flavors to shine.</p><h3>Light Red Wines</h3><p>Lighter reds like Pinot Noir and Beaujolais are best served slightly chilled at 13-16°C (55-60°F).</p><h3>Full-Bodied Red Wines</h3><p>Bold reds like Cabernet Sauvignon and Syrah should be served at room temperature, around 16-18°C (60-65°F).</p><h2>Quick Tips</h2><p>Remember: it\'s easier to warm up a wine than to cool it down. When in doubt, serve slightly cooler and let the wine warm in the glass.</p>',
                'status' => 'published',
                'is_featured' => false,
                'published_at' => now()->subDays(6),
                'meta_title' => 'Wine Serving Temperature Guide | Optimal Temperatures',
                'meta_description' => 'Learn the optimal serving temperatures for different wine types. Discover how temperature affects wine taste and enhance your wine experience.',
                'meta_keywords' => 'wine temperature, serving wine, wine serving guide, wine temperature chart',
            ],
            [
                'title' => 'Building Your Wine Collection: Tips for Beginners',
                'excerpt' => 'Starting a wine collection can be exciting but overwhelming. Here\'s a practical guide to building a collection that suits your taste and budget.',
                'content' => '<h2>Start with What You Love</h2><p>The best wine collection is one that reflects your personal taste. Begin by exploring different styles and regions to discover what you enjoy most.</p><h2>Set a Budget</h2><p>Wine collecting doesn\'t have to break the bank. Set a realistic budget and focus on finding quality wines within your price range. Remember, great wines exist at every price point.</p><h2>Diversity is Key</h2><h3>Variety of Styles</h3><p>Include a mix of reds, whites, rosés, and sparkling wines to ensure you have options for different occasions and food pairings.</p><h3>Different Regions</h3><p>Explore wines from various regions and countries. This diversity will help you develop a well-rounded palate and appreciation for different terroirs.</p><h2>Storage Considerations</h2><p>Before building a large collection, ensure you have proper storage. Even a small wine refrigerator can protect your investment and allow wines to age properly.</p><h2>Drink and Enjoy</h2><p>Remember, wine is meant to be enjoyed! Don\'t be afraid to open bottles from your collection. The best collection is one that brings you joy.</p>',
                'status' => 'published',
                'is_featured' => false,
                'published_at' => now()->subDays(7),
                'meta_title' => 'Building a Wine Collection | Beginner\'s Guide',
                'meta_description' => 'Learn how to build a wine collection as a beginner. Discover tips for selecting wines, setting budgets, and storing your collection properly.',
                'meta_keywords' => 'wine collection, wine collecting, wine cellar, wine investment',
            ],
        ];

        foreach ($blogs as $blogData) {
            $slug = Str::slug($blogData['title']);
            
            // Check if blog already exists
            $existingBlog = Blog::where('slug', $slug)->first();
            if (!$existingBlog) {
                Blog::create([
                    'user_id' => $author->id,
                    'title' => $blogData['title'],
                    'slug' => $slug,
                    'excerpt' => $blogData['excerpt'],
                    'content' => $blogData['content'],
                    'status' => $blogData['status'],
                    'is_featured' => $blogData['is_featured'],
                    'published_at' => $blogData['published_at'],
                    'meta_title' => $blogData['meta_title'],
                    'meta_description' => $blogData['meta_description'],
                    'meta_keywords' => $blogData['meta_keywords'],
                    'views_count' => rand(10, 500),
                ]);
            }
        }
    }
}
