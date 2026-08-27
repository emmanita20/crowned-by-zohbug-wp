<?php
/**
 * Crowned by Zohbug child theme bootstrap.
 *
 * The parent theme loads the full design system automatically; here we only
 * enqueue this child theme's stylesheet after the parent's, so your custom
 * CSS in style.css always wins.
 *
 * @package Crowned_by_Zohbug_Child
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueue the child stylesheet after the parent design system.
 */
function cbz_child_enqueue_styles() {
	$theme = wp_get_theme();
	wp_enqueue_style(
		'cbz-child-style',
		get_stylesheet_directory_uri() . '/style.css',
		array( 'cbz-base', 'cbz-layout', 'cbz-components', 'cbz-products', 'cbz-woocommerce', 'cbz-wordpress', 'cbz-responsive' ),
		$theme->get( 'Version' )
	);
}
add_action( 'wp_enqueue_scripts', 'cbz_child_enqueue_styles', 30 );
