<?php
/**
 * Recommended / required plugins.
 *
 * Rather than bundle TGMPA (whose GPL-licensed class must be copied in full),
 * the theme uses a lightweight admin notice that links to the plugin
 * installers for the recommended stack. A full one-click installer is
 * provided by the companion "Crowned Companion" plugin; this keeps the theme
 * compliant with Envato rules (the theme must not do plugin-territory work).
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * The recommended plugin stack.
 *
 * @return array
 */
function cbz_recommended_plugins() {
	return array(
		array(
			'slug'     => 'elementor',
			'name'     => 'Elementor',
			'required' => true,
			'note'     => __( 'Powers the drag-and-drop page builder and Crowned widget library.', 'crowned-by-zohbug-wp' ),
			'active'   => did_action( 'elementor/loaded' ),
		),
		array(
			'slug'     => 'woocommerce',
			'name'     => 'WooCommerce',
			'required' => false,
			'note'     => __( 'Adds the shop, cart, checkout and payments.', 'crowned-by-zohbug-wp' ),
			'active'   => class_exists( 'WooCommerce' ),
		),
		array(
			'slug'     => 'elementor-pro',
			'name'     => 'Elementor Pro',
			'required' => false,
			'note'     => __( 'Enables Theme Builder headers/footers and the template kit.', 'crowned-by-zohbug-wp' ),
			'active'   => defined( 'ELEMENTOR_PRO_VERSION' ),
		),
		array(
			'slug'     => 'one-click-demo-import',
			'name'     => 'One Click Demo Import',
			'required' => false,
			'note'     => __( 'Imports the demo pages and the Elementor template kit.', 'crowned-by-zohbug-wp' ),
			'active'   => class_exists( 'OCDI_Plugin' ) || defined( 'PT_OCDI_VERSION' ),
		),
	);
}

/**
 * Admin notice showing the plugin status with direct install/activate links.
 */
function cbz_plugin_notice() {
	if ( ! current_user_can( 'install_plugins' ) ) {
		return;
	}
	if ( get_option( 'cbz_plugins_notice_dismissed' ) ) {
		return;
	}

	$plugins = cbz_recommended_plugins();
	$missing = array_filter(
		$plugins,
		function ( $p ) {
			return ! $p['active'];
		}
	);

	if ( ! $missing ) {
		return;
	}
	?>
	<div class="notice notice-warning cbz-plugin-notice" style="position:relative;">
		<h3 style="margin:.6em 0 .2em;">
			<?php esc_html_e( 'Welcome to Crowned by Zohbug', 'crowned-by-zohbug-wp' ); ?>
		</h3>
		<p style="max-width:760px;">
			<?php esc_html_e( 'To get the full designer-editable experience, install the recommended plugins. Elementor powers the page builder; WooCommerce adds the shop.', 'crowned-by-zohbug-wp' ); ?>
		</p>
		<table class="widefat striped" style="max-width:820px;margin:.4em 0 .8em;">
			<tbody>
			<?php foreach ( $missing as $plugin ) : ?>
				<tr>
					<td><strong><?php echo esc_html( $plugin['name'] ); ?></strong><?php echo $plugin['required'] ? ' <span class="dashicons dashicons-star-filled" style="color:#D6A84F;" title="' . esc_attr__( 'Required', 'crowned-by-zohbug-wp' ) . '"></span>' : ''; ?></td>
					<td style="color:#666;"><?php echo esc_html( $plugin['note'] ); ?></td>
					<td style="text-align:right;">
						<a class="button button-primary" href="<?php echo esc_url( cbz_plugin_action_url( $plugin['slug'] ) ); ?>">
							<?php esc_html_e( 'Install / Activate', 'crowned-by-zohbug-wp' ); ?>
						</a>
					</td>
				</tr>
			<?php endforeach; ?>
			</tbody>
		</table>
		<p>
			<a class="button" href="<?php echo esc_url( wp_nonce_url( add_query_arg( 'cbz_dismiss_plugins', '1' ), 'cbz_dismiss_plugins' ) ); ?>">
				<?php esc_html_e( 'Dismiss this notice', 'crowned-by-zohbug-wp' ); ?>
			</a>
		</p>
	</div>
	<?php
}
add_action( 'admin_notices', 'cbz_plugin_notice' );

/**
 * Build an install/activate URL for a plugin slug.
 *
 * @param string $slug Plugin slug.
 * @return string
 */
function cbz_plugin_action_url( $slug ) {
	$plugin_file = $slug . '/' . $slug . '.php';
	if ( file_exists( WP_PLUGIN_DIR . '/' . $plugin_file ) ) {
		return wp_nonce_url(
			self_admin_url( 'plugins.php?action=activate&plugin=' . rawurlencode( $plugin_file ) ),
			'activate-plugin_' . $plugin_file
		);
	}
	return wp_nonce_url(
		self_admin_url( 'update.php?action=install-plugin&plugin=' . rawurlencode( $slug ) ),
		'install-plugin_' . $slug
	);
}

/**
 * Handle notice dismissal.
 */
function cbz_maybe_dismiss_plugins_notice() {
	if ( isset( $_GET['cbz_dismiss_plugins'] ) && current_user_can( 'install_plugins' ) ) {
		check_admin_referer( 'cbz_dismiss_plugins' );
		update_option( 'cbz_plugins_notice_dismissed', 1 );
		wp_safe_redirect( remove_query_arg( array( 'cbz_dismiss_plugins', '_wpnonce' ) ) );
		exit;
	}
}
add_action( 'admin_init', 'cbz_maybe_dismiss_plugins_notice' );

/**
 * Register the demo import with the "One Click Demo Import" plugin.
 *
 * Provides the local import files (shipped in /demo-content) when OCDI is
 * active, so designers get a working one-click import.
 */
function cbz_ocdi_import_files( $files ) {
	$dir = CBZ_THEME_DIR . '/demo-content/';
	$uri = CBZ_THEME_URI . '/demo-content/';

	$files[] = array(
		'import_file_name'           => 'Crowned by Zohbug — Full Demo',
		'local_import_file'          => file_exists( $dir . 'content.xml' ) ? $dir . 'content.xml' : '',
		'local_import_widget_file'   => '',
		'local_import_customizer_file' => file_exists( $dir . 'customizer.dat' ) ? $dir . 'customizer.dat' : '',
		'import_preview_image_url'   => $uri . 'preview.jpg',
		'preview_url'                => home_url( '/' ),
	);
	return $files;
}
add_filter( 'pt-ocdi/import_files', 'cbz_ocdi_import_files' );

/**
 * After import: assign front page, menus and set Elementor as the editor.
 */
function cbz_ocdi_after_import( $selected_import ) {
	// Assign a "Home" front page if the importer created one.
	$home = get_page_by_path( 'home' );
	if ( $home ) {
		update_option( 'show_on_front', 'page' );
		update_option( 'page_on_front', $home->ID );
	}

	// Assign menus to theme locations.
	$locations = get_theme_mod( 'nav_menu_locations', array() );
	foreach ( array( 'primary', 'footer' ) as $location ) {
		$menu = wp_get_nav_menu_object( ucfirst( $location ) . ' Menu' );
		if ( $menu ) {
			$locations[ $location ] = $menu->term_id;
		}
	}
	set_theme_mod( 'nav_menu_locations', $locations );
}
add_action( 'pt-ocdi/after_import', 'cbz_ocdi_after_import' );
