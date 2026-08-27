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
 * Detect whether we are inside the admin console (so we can gate admin.css).
 */
function cbz_is_admin_dashboard() {
	return is_admin() || ( function_exists( 'is_super_admin' ) && current_user_can( 'manage_options' ) && isset( $_GET['page'] ) );
}
