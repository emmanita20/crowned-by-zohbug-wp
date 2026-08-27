<?php
/**
 * Theme setup — supports, menus, image sizes, content width, widgets.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register theme supports and menus.
 */
function cbz_theme_setup() {
	// Translations.
	load_theme_textdomain( 'crowned-by-zohbug-wp', CBZ_THEME_DIR . '/languages' );

	// Basic WordPress support.
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'custom-logo', array(
		'height'      => 90,
		'width'       => 260,
		'flex-height' => true,
		'flex-width'  => true,
	) );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support( 'customize-selective-refresh-widgets' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'automatic-feed-links' );

	// WooCommerce.
	add_theme_support( 'woocommerce', array(
		'thumbnail_image_width' => 600,
		'single_image_width'    => 900,
		'product_grid'          => array(
			'default_columns' => 4,
			'min_columns'     => 2,
			'max_columns'     => 4,
		),
	) );
	add_theme_support( 'wc-product-gallery-zoom' );
	add_theme_support( 'wc-product-gallery-lightbox' );
	add_theme_support( 'wc-product-gallery-slider' );

	// Menus.
	register_nav_menus( array(
		'primary' => __( 'Primary Menu', 'crowned-by-zohbug-wp' ),
		'footer'  => __( 'Footer Menu', 'crowned-by-zohbug-wp' ),
	) );

	// Content width.
	if ( ! isset( $GLOBALS['content_width'] ) ) {
		$GLOBALS['content_width'] = 1280;
	}
}
add_action( 'after_setup_theme', 'cbz_theme_setup' );

/**
 * Register widget areas (announcement, shop sidebar, footer).
 */
function cbz_widgets_init() {
	register_sidebar( array(
		'name'          => __( 'Shop Sidebar', 'crowned-by-zohbug-wp' ),
		'id'            => 'shop-sidebar',
		'description'   => __( 'Shown on the WooCommerce shop / archive pages.', 'crowned-by-zohbug-wp' ),
		'before_widget' => '<div id="%1$s" class="widget %2$s">',
		'after_widget'  => '</div>',
		'before_title'  => '<h3 class="widget__title">',
		'after_title'   => '</h3>',
	) );
}
add_action( 'widgets_init', 'cbz_widgets_init' );

/**
 * Image sizes used by the design system.
 */
function cbz_image_sizes() {
	add_image_size( 'cbz-card', 600, 800, true );
	add_image_size( 'cbz-hero', 1600, 1000, true );
	add_image_size( 'cbz-wide', 1600, 900, true );
}
add_action( 'after_setup_theme', 'cbz_image_sizes' );
