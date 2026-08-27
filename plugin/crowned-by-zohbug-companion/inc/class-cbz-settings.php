<?php
/**
 * Admin settings — brand options under a "Crowned by Zohbug" top-level menu.
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Settings page + menu.
 */
class CBZ_Companion_Settings {

	const PAGE    = 'crowned-by-zohbug';
	const OPTION  = 'cbz_settings';
	const GROUP   = 'cbz_settings_group';

	/**
	 * Register hooks.
	 */
	public function __construct() {
		add_action( 'admin_menu', array( $this, 'menu' ) );
		add_action( 'admin_init', array( $this, 'fields' ) );
	}

	/**
	 * Default settings.
	 *
	 * @return array
	 */
	public static function defaults() {
		return array(
			'whatsapp'         => 'https://wa.me/2348105550142',
			'phone'            => '+234 810 555 0142',
			'email'            => 'care@crownedbyzohbug.com',
			'instagram'        => 'https://www.instagram.com/crownedbyzobug',
			'tiktok'           => 'https://www.tiktok.com/@crownedbyzobug',
			'facebook'         => 'https://www.facebook.com/crownedbyzohbug',
			'chat_enabled'     => '1',
			'announcement'     => 'Free shipping on selected orders',
			'free_ship_threshold' => 300000,
			'team_discount_pct'   => 15,
		);
	}

	/**
	 * Get a setting with default fallback.
	 *
	 * @param string $key Key.
	 * @return mixed
	 */
	public static function get( $key ) {
		$all = get_option( self::OPTION, array() );
		$all = wp_parse_args( is_array( $all ) ? $all : array(), self::defaults() );
		return $all[ $key ] ?? '';
	}

	/**
	 * Admin menu.
	 */
	public function menu() {
		add_menu_page(
			__( 'Crowned by Zohbug', 'crowned-by-zohbug-companion' ),
			__( 'Crowned', 'crowned-by-zohbug-companion' ),
			'manage_options',
			self::PAGE,
			array( $this, 'render' ),
			'dashicons-star-filled',
			56
		);
		add_submenu_page(
			self::PAGE,
			__( 'Settings', 'crowned-by-zohbug-companion' ),
			__( 'Settings', 'crowned-by-zohbug-companion' ),
			'manage_options',
			self::PAGE,
			array( $this, 'render' )
		);
	}

	/**
	 * Register fields.
	 */
	public function fields() {
		register_setting( self::GROUP, self::OPTION, array( $this, 'sanitize' ) );
	}

	/**
	 * Sanitise the whole settings payload.
	 *
	 * @param array $input Raw input.
	 * @return array
	 */
	public function sanitize( $input ) {
		$clean = array();
		foreach ( self::defaults() as $key => $default ) {
			if ( ! isset( $input[ $key ] ) ) {
				$clean[ $key ] = $default;
				continue;
			}
			if ( in_array( $key, array( 'free_ship_threshold', 'team_discount_pct' ), true ) ) {
				$clean[ $key ] = max( 0, (int) $input[ $key ] );
			} else {
				$clean[ $key ] = sanitize_text_field( wp_unslash( $input[ $key ] ) );
			}
		}
		return $clean;
	}

	/**
	 * Settings page markup.
	 */
	public function render() {
		$d = wp_parse_args( get_option( self::OPTION, array() ), self::defaults() );
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'Crowned by Zohbug — Store Settings', 'crowned-by-zohbug-companion' ); ?></h1>
			<form method="post" action="options.php">
				<?php settings_fields( self::GROUP ); ?>
				<table class="form-table" role="presentation">
					<tr>
						<th scope="row"><?php esc_html_e( 'WhatsApp link', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="url" name="<?php echo esc_attr( self::OPTION ); ?>[whatsapp]" value="<?php echo esc_attr( $d['whatsapp'] ); ?>"><p class="description"><?php esc_html_e( 'Full wa.me link used by the concierge and contact buttons.', 'crowned-by-zohbug-companion' ); ?></p></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Phone', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="text" name="<?php echo esc_attr( self::OPTION ); ?>[phone]" value="<?php echo esc_attr( $d['phone'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Support email', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="email" name="<?php echo esc_attr( self::OPTION ); ?>[email]" value="<?php echo esc_attr( $d['email'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Instagram', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="url" name="<?php echo esc_attr( self::OPTION ); ?>[instagram]" value="<?php echo esc_attr( $d['instagram'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'TikTok', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="url" name="<?php echo esc_attr( self::OPTION ); ?>[tiktok]" value="<?php echo esc_attr( $d['tiktok'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Facebook', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="url" name="<?php echo esc_attr( self::OPTION ); ?>[facebook]" value="<?php echo esc_attr( $d['facebook'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Announcement bar text', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="regular-text" type="text" name="<?php echo esc_attr( self::OPTION ); ?>[announcement]" value="<?php echo esc_attr( $d['announcement'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Free-shipping threshold (₦)', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="small-text" type="number" min="0" step="1000" name="<?php echo esc_attr( self::OPTION ); ?>[free_ship_threshold]" value="<?php echo esc_attr( $d['free_ship_threshold'] ); ?>"></td>
					</tr>
					<tr>
						<th scope="row"><?php esc_html_e( 'Staff team discount (%)', 'crowned-by-zohbug-companion' ); ?></th>
						<td><input class="small-text" type="number" min="0" max="50" name="<?php echo esc_attr( self::OPTION ); ?>[team_discount_pct]" value="<?php echo esc_attr( $d['team_discount_pct'] ); ?>"></td>
					</tr>
				</table>
				<?php submit_button( __( 'Save settings', 'crowned-by-zohbug-companion' ) ); ?>
			</form>
		</div>
		<?php
	}
}
