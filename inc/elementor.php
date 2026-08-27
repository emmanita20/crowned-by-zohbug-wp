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
			'title' => __( 'Crowned by Zohbug', 'crowned-by-zohbug' ),
			'icon'  => 'fa fa-crown',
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
 * Register our custom Elementor widgets.
 */
function cbz_register_widgets( $widgets_manager ) {
	require_once CBZ_THEME_DIR . '/inc/widgets/class-cbz-widget-announcement.php';
	require_once CBZ_THEME_DIR . '/inc/widgets/class-cbz-widget-product-grid.php';
	require_once CBZ_THEME_DIR . '/inc/widgets/class-cbz-widget-chat.php';
	require_once CBZ_THEME_DIR . '/inc/widgets/class-cbz-widget-values.php';

	$widgets_manager->register( new \CBZ_Widget_Announcement() );
	$widgets_manager->register( new \CBZ_Widget_Product_Grid() );
	$widgets_manager->register( new \CBZ_Widget_Chat() );
	$widgets_manager->register( new \CBZ_Widget_Values() );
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
