<?php
/**
 * Front-end form handlers — contact and newsletter.
 *
 * The theme keeps these dependency-free so they work without the companion
 * plugin: submissions are stored as a custom post type (reviewed in wp-admin)
 * and optionally emailed to the store address.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register the private CPT that stores contact + newsletter submissions.
 */
function cbz_register_form_cpt() {
	register_post_type(
		'cbz_message',
		array(
			'labels'       => array(
				'name'          => __( 'Messages', 'crowned-by-zohbug-wp' ),
				'singular_name' => __( 'Message', 'crowned-by-zohbug-wp' ),
				'menu_name'     => __( 'Crowned Messages', 'crowned-by-zohbug-wp' ),
			),
			'public'       => false,
			'show_ui'      => true,
			'show_in_menu' => 'tools.php',
			'supports'     => array( 'title', 'editor', 'custom-fields' ),
			'capability_type' => 'post',
			'map_meta_cap' => true,
		)
	);
}
add_action( 'init', 'cbz_register_form_cpt' );

/**
 * Handle the contact form POST.
 */
function cbz_handle_contact() {
	if ( ! isset( $_POST['cbz_contact_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['cbz_contact_nonce'] ) ), 'cbz_contact' ) ) {
		wp_die( esc_html__( 'Security check failed. Please go back and try again.', 'crowned-by-zohbug-wp' ) );
	}

	$name    = isset( $_POST['name'] ) ? sanitize_text_field( wp_unslash( $_POST['name'] ) ) : '';
	$email   = isset( $_POST['email'] ) ? sanitize_email( wp_unslash( $_POST['email'] ) ) : '';
	$message = isset( $_POST['message'] ) ? sanitize_textarea_field( wp_unslash( $_POST['message'] ) ) : '';

	if ( ! $name || ! is_email( $email ) || strlen( $message ) < 10 ) {
		wp_safe_redirect( add_query_arg( 'cbz_contact', 'invalid', wp_get_referer() ? wp_get_referer() : home_url( '/contact/' ) ) );
		exit;
	}

	$post_id = wp_insert_post(
		array(
			'post_type'   => 'cbz_message',
			'post_title'  => sprintf( /* translators: 1: name, 2: email. */ __( 'Contact from %1$s <%2$s>', 'crowned-by-zohbug-wp' ), $name, $email ),
			'post_status' => 'private',
			'post_content' => $message,
			'meta_input'  => array(
				'_cbz_email' => $email,
				'_cbz_kind'  => 'contact',
			),
		)
	);

	// Email the store (if an address is configured).
	$to = get_option( 'cbz_contact_email', get_option( 'admin_email' ) );
	if ( $to && $post_id ) {
		wp_mail(
			$to,
			sprintf( /* translators: sender name. */ __( '[Crowned by Zohbug] Contact from %s', 'crowned-by-zohbug-wp' ), $name ),
			$message . "\n\n---\n" . $name . ' <' . $email . '>',
			array( 'Reply-To: ' . $name . ' <' . $email . '>' )
		);
	}

	wp_safe_redirect( add_query_arg( 'cbz_contact', 'sent', wp_get_referer() ? wp_get_referer() : home_url( '/contact/' ) ) );
	exit;
}
add_action( 'admin_post_nopriv_cbz_contact', 'cbz_handle_contact' );
add_action( 'admin_post_cbz_contact', 'cbz_handle_contact' );

/**
 * Handle the newsletter form POST (from the static/Elementor widget).
 */
function cbz_handle_newsletter() {
	$email = isset( $_POST['cbz_newsletter_email'] ) ? sanitize_email( wp_unslash( $_POST['cbz_newsletter_email'] ) ) : '';
	$refer = wp_get_referer() ? wp_get_referer() : home_url( '/' );

	if ( ! is_email( $email ) ) {
		wp_safe_redirect( add_query_arg( 'cbz_newsletter', 'invalid', $refer ) );
		exit;
	}

	// Store as a subscriber message; double opt-in/mailer integration is a plugin concern.
	wp_insert_post(
		array(
			'post_type'   => 'cbz_message',
			'post_title'  => sprintf( /* translators: email. */ __( 'Newsletter signup: %s', 'crowned-by-zohbug-wp' ), $email ),
			'post_status' => 'private',
			'meta_input'  => array(
				'_cbz_email' => $email,
				'_cbz_kind'  => 'newsletter',
			),
		)
	);

	wp_safe_redirect( add_query_arg( 'cbz_newsletter', 'signed', $refer ) );
	exit;
}
add_action( 'admin_post_nopriv_cbz_newsletter', 'cbz_handle_newsletter' );
add_action( 'admin_post_cbz_newsletter', 'cbz_handle_newsletter' );

/**
 * Surface a small success/error notice when the form redirects back.
 */
function cbz_form_notices() {
	if ( isset( $_GET['cbz_contact'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$kind  = sanitize_key( wp_unslash( $_GET['cbz_contact'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$ok    = 'sent' === $kind;
		$text  = $ok ? __( 'Message received — we\'ll reply within one business day.', 'crowned-by-zohbug-wp' ) : __( 'Please check your details and try again.', 'crowned-by-zohbug-wp' );
		printf( '<div class="alert alert--%1$s" role="alert">%2$s</div>', esc_attr( $ok ? 'success' : 'error' ), esc_html( $text ) );
	}
}
add_action( 'wp_body_open', 'cbz_form_notices' );
