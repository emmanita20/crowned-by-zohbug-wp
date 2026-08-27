<?php
/**
 * Plugin Name:       Crowned by Zohbug Companion
 * Plugin URI:        https://www.crownedbyzohbug.com/
 * Description:        Adds Crowned by Zohbug store features — brand settings, custom-order requests, the Crown Concierge contacts inbox, and the one-click Elementor template-kit importer. Pairs with the Crowned by Zohbug theme.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            Crowned by Zohbug
 * Author URI:        https://www.crownedbyzohbug.com/
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       crowned-by-zohbug-companion
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'CBZ_COMPANION_VERSION', '1.0.0' );
define( 'CBZ_COMPANION_DIR', plugin_dir_path( __FILE__ ) );
define( 'CBZ_COMPANION_URI', plugin_dir_url( __FILE__ ) );

require_once CBZ_COMPANION_DIR . 'inc/class-cbz-cpt.php';
require_once CBZ_COMPANION_DIR . 'inc/class-cbz-settings.php';
require_once CBZ_COMPANION_DIR . 'inc/class-cbz-shortcodes.php';
require_once CBZ_COMPANION_DIR . 'inc/class-cbz-forms.php';
require_once CBZ_COMPANION_DIR . 'inc/class-cbz-demo.php';
require_once CBZ_COMPANION_DIR . 'inc/class-cbz-kit-importer.php';

/**
 * Plugin activation: register post types then flush rewrite rules.
 */
function cbz_companion_activate() {
	CBZ_Companion_CPT::register();
	flush_rewrite_rules();
}
register_activation_hook( __FILE__, 'cbz_companion_activate' );

/**
 * Load translations.
 */
function cbz_companion_textdomain() {
	load_plugin_textdomain( 'crowned-by-zohbug-companion', false, dirname( plugin_basename( __FILE__ ) ) . '/languages' );
}
add_action( 'init', 'cbz_companion_textdomain' );

/**
 * Boot the plugin.
 */
function cbz_companion_boot() {
	new CBZ_Companion_CPT();
	new CBZ_Companion_Settings();
	new CBZ_Companion_Shortcodes();
	new CBZ_Companion_Forms();
	new CBZ_Companion_Demo();

	if ( did_action( 'elementor/loaded' ) ) {
		new CBZ_Companion_Kit_Importer();
	}
}
add_action( 'plugins_loaded', 'cbz_companion_boot', 20 );

/**
 * Declare the Elementor template-kit location for Elementor Pro's finder.
 */
function cbz_companion_elementor_kit_dir( $dirs ) {
	$dirs[] = CBZ_COMPANION_DIR . 'template-kit/';
	return $dirs;
}
add_filter( 'elementor_pro/import_kit/directories', 'cbz_companion_elementor_kit_dir' );
