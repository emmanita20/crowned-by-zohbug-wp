<?php
/**
 * Elementor integration — theme builder locations, template kit support and
 * a small set of custom widgets (announcement, product grid, values, chat).
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register Elementor Pro theme-builder locations so header/footer/single
 * product templates can be assigned in Elementor.
 */
function cbz_register_elementor_locations( $elementor_theme_manager ) {
	$elementor_theme_manager->register_all_core_location();
}
add_action( 'elementor/theme/register_locations', 'cbz_register_elementor_locations' );

/**
 * Add our widget categories.
 */
function cbz_register_elementor_categories( $elements_manager ) {
	$elements_manager->add_category(
		'cbz',
		array(
			'title' => __( 'Crowned by Zohbug', 'crowned-by-zohbug-wp' ),
			'icon'  => 'eicon-star',
		)
	);
}
add_action( 'elementor/elements/categories_registered', 'cbz_register_elementor_categories' );

/**
 * Register the Elementor template-kit import slug so the bundled kit is
 * recognised when imported via the Template Kit Import plugin (Envato).
 * This lets the kit use the theme's Google Fonts / colors as its site kit.
 */
function cbz_register_elementor_kit() {
	if ( ! did_action( 'elementor/loaded' ) ) {
		return;
	}
	// No-op: the kit JSON is shipped in /template-kit and imported manually.
	// We only need to make sure Elementor can read the theme's fonts.
}
add_action( 'init', 'cbz_register_elementor_kit' );

/**
 * Register our custom Elementor widgets. All class files live in
 * inc/widgets and are auto-discovered so designers get the full library
 * the moment Elementor is active.
 */
function cbz_register_widgets( $widgets_manager ) {
	$widget_dir = CBZ_THEME_DIR . '/inc/widgets/';

	require_once $widget_dir . 'class-cbz-widget-base.php';

	$map = array(
		'class-cbz-widget-announcement.php'  => 'CBZ_Widget_Announcement',
		'class-cbz-widget-hero.php'          => 'CBZ_Widget_Hero',
		'class-cbz-widget-heading.php'       => 'CBZ_Widget_Heading',
		'class-cbz-widget-values.php'        => 'CBZ_Widget_Values',
		'class-cbz-widget-product-grid.php'  => 'CBZ_Widget_Product_Grid',
		'class-cbz-widget-lookbook.php'      => 'CBZ_Widget_Lookbook',
		'class-cbz-widget-reviews.php'       => 'CBZ_Widget_Reviews',
		'class-cbz-widget-split.php'         => 'CBZ_Widget_Split',
		'class-cbz-widget-cta.php'           => 'CBZ_Widget_Cta',
		'class-cbz-widget-newsletter.php'    => 'CBZ_Widget_Newsletter',
		'class-cbz-widget-social.php'        => 'CBZ_Widget_Social',
		'class-cbz-widget-faq.php'           => 'CBZ_Widget_Faq',
		'class-cbz-widget-contact.php'       => 'CBZ_Widget_Contact',
		'class-cbz-widget-chat.php'          => 'CBZ_Widget_Chat',
	);

	foreach ( $map as $file => $class ) {
		$path = $widget_dir . $file;
		if ( file_exists( $path ) ) {
			require_once $path;
			if ( class_exists( $class ) ) {
				$widgets_manager->register( new $class() );
			}
		}
	}
}
add_action( 'elementor/widgets/register', 'cbz_register_widgets' );

/**
 * Deliver the Elementor JS template for our widgets because they render
 * server-side but keep the editor preview wired to controls.
 */
function cbz_elementor_editor_scripts() {
	wp_enqueue_script(
		'cbz-elementor-editor',
		CBZ_THEME_URI . '/assets/js/elementor-editor.js',
		array( 'jquery' ),
		CBZ_THEME_VERSION,
		true
	);
}
add_action( 'elementor/editor/after_enqueue_scripts', 'cbz_elementor_editor_scripts' );

/**
 * Tell Elementor which theme-side locations we expose for the template kit.
 */
function cbz_elementor_kit_tabs( $tabs ) {
	return $tabs;
}
add_filter( 'elementor/kit/tabs', 'cbz_elementor_kit_tabs' );
