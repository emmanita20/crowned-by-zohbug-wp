<?php
/**
 * Crowned by Zohbug — theme bootstrap.
 *
 * Loads feature modules, registers theme supports, enqueues the design system,
 * and provides hooks for WooCommerce + Elementor + the companion feature plugin.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CBZ_THEME_VERSION', '1.0.0' );
define( 'CBZ_THEME_DIR', get_template_directory() );
define( 'CBZ_THEME_URI', get_template_directory_uri() );

/* ── Feature modules ─────────────────────────────────────────────────────── */
require CBZ_THEME_DIR . '/inc/setup.php';
require CBZ_THEME_DIR . '/inc/enqueue.php';
require CBZ_THEME_DIR . '/inc/template-functions.php';
require CBZ_THEME_DIR . '/inc/forms.php';
require CBZ_THEME_DIR . '/inc/elementor.php';
require CBZ_THEME_DIR . '/inc/plugins.php';
require CBZ_THEME_DIR . '/inc/woocommerce.php';
require CBZ_THEME_DIR . '/inc/chat.php';

/**
 * Convenience: relative asset path from a theme asset (e.g. assets/css/base.css).
 */
function cbz_asset( $path ) {
	return CBZ_THEME_URI . '/' . ltrim( $path, '/' );
}

/**
 * Detect whether a post is built with Elementor and has content.
 *
 * Used so template files render the Elementor document (via the_content)
 * instead of the theme's hard-coded static markup when an Elementor kit or
 * designer has built the page.
 *
 * @param int|null $post_id Post ID; defaults to the current post.
 * @return bool
 */
function cbz_is_built_with_elementor( $post_id = null ) {
	$post_id = $post_id ? $post_id : get_the_ID();
	if ( ! $post_id ) {
		return false;
	}
	if ( class_exists( '\Elementor\Plugin' ) ) {
		$document = \Elementor\Plugin::$instance->documents->get( $post_id );
		if ( $document && $document->is_built_with_elementor() ) {
			return true;
		}
	}
	// Fallback for when Elementor classes are not loaded.
	$mode = get_post_meta( $post_id, '_elementor_edit_mode', true );
	$data = get_post_meta( $post_id, '_elementor_data', true );
	return 'builder' === $mode && ! empty( $data ) && '[]' !== $data;
}

/**
 * Detect whether we are inside the admin console (so we can gate admin.css).
 */
function cbz_is_admin_dashboard() {
	return is_admin() || ( function_exists( 'is_super_admin' ) && current_user_can( 'manage_options' ) && isset( $_GET['page'] ) );
}
