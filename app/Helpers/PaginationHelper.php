<?php

namespace App\Helpers;

class PaginationHelper
{
    /**
     * Maximum allowed items per page to prevent database dump attacks
     */
    public const MAX_PER_PAGE = 100;

    /**
     * Default items per page
     */
    public const DEFAULT_PER_PAGE = 10;

    /**
     * Get validated per_page value with upper bound protection
     *
     * @param int|null $requestedPerPage
     * @param int $default
     * @return int
     */
    public static function getPerPage(?int $requestedPerPage, int $default = self::DEFAULT_PER_PAGE): int
    {
        if ($requestedPerPage === null) {
            return $default;
        }

        // Ensure per_page is between 1 and MAX_PER_PAGE
        return max(1, min($requestedPerPage, self::MAX_PER_PAGE));
    }
}
