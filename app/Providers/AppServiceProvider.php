<?php
/**
 * Application Service Provider (Tempat Binding ContohInterface -> ContohRepository)
 * app/Providers/AppServiceProvider.php
 */

class AppServiceProvider {
    public static function register(): void {
        Container::bind(UserInterface::class, UserRepository::class);
        Container::bind(CategoryInterface::class, CategoryRepository::class);
        Container::bind(ComplaintInterface::class, ComplaintRepository::class);
    }
}
