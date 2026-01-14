<?php

namespace App\Console\Commands;

use App\Models\Blog;
use Illuminate\Console\Command;

class FixBlogPublishedAt extends Command
{
    protected $signature = 'blog:fix-published-at';
    protected $description = 'Fix blogs with published status but null or future published_at';

    public function handle()
    {
        // Find blogs with published status but null published_at
        $nullPublishedAt = Blog::where('status', 'published')
            ->whereNull('published_at')
            ->get();
        
        if ($nullPublishedAt->count() > 0) {
            $this->info("Found {$nullPublishedAt->count()} blogs with null published_at:");
            foreach ($nullPublishedAt as $blog) {
                $this->line("  - ID {$blog->id}: {$blog->title}");
                $blog->update(['published_at' => now()]);
            }
            $this->info("Fixed blogs with null published_at.");
        }

        // Find blogs with published status but future published_at
        $futurePublishedAt = Blog::where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '>', now())
            ->get();
        
        if ($futurePublishedAt->count() > 0) {
            $this->info("Found {$futurePublishedAt->count()} blogs with future published_at:");
            foreach ($futurePublishedAt as $blog) {
                $this->line("  - ID {$blog->id}: {$blog->title} (published_at: {$blog->published_at})");
                // Ask if user wants to fix them
                if ($this->confirm("Fix blog ID {$blog->id}?", true)) {
                    $blog->update(['published_at' => now()]);
                    $this->info("Fixed blog ID {$blog->id}.");
                }
            }
        }

        // Show summary
        $totalPublished = Blog::published()->count();
        $totalPublishedStatus = Blog::where('status', 'published')->count();
        
        $this->info("\nSummary:");
        $this->line("Total blogs with published status: {$totalPublishedStatus}");
        $this->line("Total blogs matching published() scope: {$totalPublished}");
        
        if ($totalPublishedStatus !== $totalPublished) {
            $this->warn("Mismatch detected! Some published blogs are not showing.");
        } else {
            $this->info("All published blogs are showing correctly.");
        }

        return 0;
    }
}
