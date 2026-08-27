<?php
/**
 * Enqueue the design system — fonts, CSS, and a light theme script.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Enqueue the @font-face declarations and all stylesheets.
 *
 * Fonts are served locally from /assets/fonts via @font-face in
 * assets/css/typography.css. We preload the two most important faces.
 */
function cbz_enqueue_styles() {
	$base = CBZ_THEME_URI . '/assets/css/';

	// Global design tokens first.
	$css = array(
		'variables',
		'reset',
		'typography',
		'base',
		'layout',
		'components',
		'forms',
		'navigation',
		'products',
		'checkout',
		'account',
		'admin',
		'responsive',
	);

	foreach ( $css as $handle ) {
		wp_enqueue_style( 'cbz-' . $handle, $base . $handle . '.css', array(), CBZ_THEME_VERSION );
	}

	// WordPress theme specifics (mobile nav, post cards, blocks, comments).
	wp_enqueue_style( 'cbz-wordpress', $base . 'wordpress.css', array( 'cbz-base', 'cbz-layout' ), CBZ_THEME_VERSION );

	// WooCommerce integration styles (theme-specific overrides).
	wp_enqueue_style( 'cbz-woocommerce', $base . 'woocommerce.css', array( 'cbz-base', 'cbz-products', 'cbz-wordpress' ), CBZ_THEME_VERSION );

	// Preload the hero image for a fast LCP on the front page.
	if ( file_exists( CBZ_THEME_DIR . '/assets/images/editorial/hero.jpg' ) ) {
		$hero_src = esc_url( cbz_asset( 'assets/images/editorial/hero.jpg' ) );
		wp_enqueue_style( 'cbz-preload-hero', false );
		$inline   = '@media (max-width:900px){ .hero__media{ display:none; } }';
		// Server-side <link rel="preload"> for the LCP image.
		add_action(
			'wp_head',
			function () use ( $hero_src ) {
				printf(
					'<link rel="preload" as="image" href="%s" fetchpriority="high">' . "\n",
					esc_url( $hero_src )
				);
			},
			1
		);
		wp_add_inline_style( 'cbz-preload-hero', $inline );
	}
}

/**
 * Admin styles are only needed inside the admin console, never on the front end.
 */
function cbz_enqueue_admin_styles() {
	if ( ! is_admin() ) {
		wp_dequeue_style( 'cbz-admin' );
	}
}
add_action( 'wp_enqueue_scripts', 'cbz_enqueue_admin_styles', 25 );
add_action( 'wp_enqueue_scripts', 'cbz_enqueue_styles', 20 );

/**
 * Enqueue the theme script (mobile nav, reveal, announcement close).
 */
function cbz_enqueue_scripts() {
	wp_enqueue_script( 'cbz-theme', CBZ_THEME_URI . '/assets/js/theme.js', array(), CBZ_THEME_VERSION, true );
	wp_localize_script( 'cbz-theme', 'CBZ', array(
		'ajaxUrl' => admin_url( 'admin-ajax.php' ),
	) );
}
add_action( 'wp_enqueue_scripts', 'cbz_enqueue_scripts', 20 );

/**
 * Remove WooCommerce default styles that clash with the design system.
 */
function cbz_dequeue_woo_styles() {
	wp_dequeue_style( 'woocommerce-general' );
	wp_dequeue_style( 'woocommerce-layout' );
	wp_dequeue_style( 'woocommerce-smallscreen' );
}
add_action( 'wp_enqueue_scripts', 'cbz_dequeue_woo_styles', 100 );
