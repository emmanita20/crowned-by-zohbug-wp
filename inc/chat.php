<?php
/**
 * Crown Concierge — WhatsApp / chat settings for the theme.
 *
 * Registers a Customizer section for the WhatsApp number and concierge toggle,
 * and exposes the values to the front end. The static demo ships its own
 * widget (assets/js/chat.js); on the WordPress build this module provides the
 * same options through the Customizer so a client can wire their number
 * without touching code.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register Customizer settings for the concierge chat.
 *
 * @param WP_Customize_Manager $wp_customize Customizer manager.
 */
function cbz_chat_customize_register( $wp_customize ) {
	$wp_customize->add_section(
		'cbz_chat',
		array(
			'title'    => __( 'Crown Concierge Chat', 'crowned-by-zohbug-wp' ),
			'priority' => 160,
		)
	);

	$wp_customize->add_setting(
		'cbz_chat_enabled',
		array(
			'default'           => '1',
			'sanitize_callback' => 'cbz_sanitize_checkbox',
		)
	);
	$wp_customize->add_control(
		'cbz_chat_enabled',
		array(
			'label'   => __( 'Enable concierge chat widget', 'crowned-by-zohbug-wp' ),
			'section' => 'cbz_chat',
			'type'    => 'checkbox',
		)
	);

	$wp_customize->add_setting(
		'cbz_whatsapp',
		array(
			'default'           => 'https://wa.me/2348105550142',
			'sanitize_callback' => 'esc_url_raw',
		)
	);
	$wp_customize->add_control(
		'cbz_whatsapp',
		array(
			'label'       => __( 'WhatsApp link', 'crowned-by-zohbug-wp' ),
			'description' => __( 'Full wa.me link, e.g. https://wa.me/2348012345678', 'crowned-by-zohbug-wp' ),
			'section'     => 'cbz_chat',
			'type'        => 'url',
		)
	);

	$wp_customize->add_setting(
		'cbz_announcement_lead',
		array(
			'default'           => __( 'Free shipping on selected orders', 'crowned-by-zohbug-wp' ),
			'sanitize_callback' => 'sanitize_text_field',
		)
	);
	$wp_customize->add_control(
		'cbz_announcement_lead',
		array(
			'label'   => __( 'Announcement bar text', 'crowned-by-zohbug-wp' ),
			'section' => 'cbz_chat',
			'type'    => 'text',
		)
	);
}
add_action( 'customize_register', 'cbz_chat_customize_register' );

/**
 * Checkbox sanitiser.
 *
 * @param mixed $checked Value.
 * @return string
 */
function cbz_sanitize_checkbox( $checked ) {
	return ( isset( $checked ) && true === (bool) $checked ) ? '1' : '';
}

/**
 * Render the floating WhatsApp concierge button on the front end.
 * The richer in-page chat widget is provided by the companion plugin /
 * static app; this guarantees a working contact path on the WP theme.
 */
function cbz_render_chat_fab() {
	if ( is_admin() ) {
		return;
	}
	if ( get_option( 'cbz_chat_enabled', '1' ) !== '1' ) {
		return;
	}
	$wa = get_option( 'cbz_whatsapp', 'https://wa.me/2348105550142' );
	if ( ! $wa ) {
		return;
	}
	$url = $wa . ( str_contains( $wa, '?' ) ? '&' : '?' ) . 'text=' . rawurlencode( __( 'Hello Crowned by Zohbug 👑', 'crowned-by-zohbug-wp' ) );
	?>
	<a class="chat-fab chat-fab--wa" href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener noreferrer"
		aria-label="<?php esc_attr_e( 'Chat with us on WhatsApp', 'crowned-by-zohbug-wp' ); ?>">
		<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
			<path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.2A8.5 8.5 0 1 1 21 12z"/>
		</svg>
	</a>
	<?php
}
add_action( 'wp_footer', 'cbz_render_chat_fab', 20 );
