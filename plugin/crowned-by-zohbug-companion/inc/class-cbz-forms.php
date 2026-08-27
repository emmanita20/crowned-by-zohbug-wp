<?php
/**
 * Front-end form handlers — custom orders, contact, newsletter.
 *
 * Plugin-territory version (the theme has a minimal fallback). Posts to
 * admin-post.php with nonce verification, stores into the CPTs and emails
 * the configured support address.
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Form endpoints.
 */
class CBZ_Companion_Forms {

	/**
	 * Register hooks.
	 */
	public function __construct() {
		$actions = array( 'cbz_custom_order', 'cbz_contact', 'cbz_newsletter' );
		foreach ( $actions as $action ) {
			add_action( 'admin_post_nopriv_' . $action, array( $this, 'dispatch' ) );
			add_action( 'admin_post_' . $action, array( $this, 'dispatch' ) );
		}
	}

	/**
	 * Route the request to the right handler.
	 */
	public function dispatch() {
		$action = isset( $_REQUEST['action'] ) ? sanitize_key( wp_unslash( $_REQUEST['action'] ) ) : '';
		if ( method_exists( $this, 'handle_' . $action ) ) {
			$this->{'handle_' . $action}();
		} else {
			wp_die( esc_html__( 'Unknown form action.', 'crowned-by-zohbug-companion' ) );
		}
	}

	/**
	 * Verify a nonce for a form.
	 *
	 * @param string $action Nonce action.
	 */
	private function verify( $action ) {
		$nonce = isset( $_POST[ $action . '_nonce' ] ) ? sanitize_text_field( wp_unslash( $_POST[ $action . '_nonce' ] ) ) : '';
		if ( ! wp_verify_nonce( $nonce, $action ) ) {
			wp_die( esc_html__( 'Security check failed. Please go back and try again.', 'crowned-by-zohbug-companion' ) );
		}
	}

	/**
	 * Custom order brief.
	 */
	public function handle_cbz_custom_order() {
		$this->verify( 'cbz_custom_order' );
		$refer = wp_get_referer() ? wp_get_referer() : home_url( '/custom-orders/' );

		$name  = $this->field( 'first_name' ) . ' ' . $this->field( 'last_name' );
		$email = $this->field( 'email', 'sanitize_email' );
		$phone = $this->field( 'phone' );

		if ( ! trim( $name ) || ! is_email( $email ) ) {
			$this->redirect( $refer, 'custom_order', 'invalid' );
		}

		$wig_fields = array( 'type', 'texture', 'length', 'density', 'lace', 'color', 'customizations', 'notes' );
		$meta       = array( '_cbz_email' => $email, '_cbz_phone' => $phone, '_cbz_status' => 'New' );
		foreach ( $wig_fields as $f ) {
			$key = '_cbz_' . $f;
			if ( is_array( $_POST[ $f ] ?? null ) ) { // phpcs:ignore WordPress.Security.NonceVerification
				$meta[ $key ] = implode( ', ', array_map( 'sanitize_text_field', wp_unslash( $_POST[ $f ] ) ) ); // phpcs:ignore
			} else {
				$meta[ $key ] = $this->field( $f );
			}
		}

		wp_insert_post(
			array(
				'post_type'    => CBZ_Companion_CPT::CUSTOM_ORDER,
				'post_title'   => sprintf(
					/* translators: 1 customer name, 2 type, 3 length. */
					__( '%1$s — %2$s %3$s', 'crowned-by-zohbug-companion' ),
					$name,
					$meta['_cbz_type'],
					$meta['_cbz_length']
				),
				'post_status'  => 'private',
				'post_content' => $meta['_cbz_notes'] ? $meta['_cbz_notes'] : __( 'No notes supplied.', 'crowned-by-zohbug-companion' ),
				'meta_input'   => $meta,
			)
		);

		$this->notify(
			sprintf( /* translators: name. */ __( '[Crowned by Zohbug] New custom order from %s', 'crowned-by-zohbug-companion' ), $name ),
			$this->summary( $name, $email, $phone, $meta ),
			$email, $name
		);

		$this->redirect( $refer, 'custom_order', 'sent' );
	}

	/**
	 * Contact form.
	 */
	public function handle_cbz_contact() {
		$this->verify( 'cbz_contact' );
		$refer   = wp_get_referer() ? wp_get_referer() : home_url( '/contact/' );
		$name    = $this->field( 'name' );
		$email   = $this->field( 'email', 'sanitize_email' );
		$subject = $this->field( 'subject' );
		$message = $this->field( 'message', 'sanitize_textarea_field' );

		if ( ! $name || ! is_email( $email ) || strlen( $message ) < 10 ) {
			$this->redirect( $refer, 'contact', 'invalid' );
		}

		wp_insert_post(
			array(
				'post_type'    => CBZ_Companion_CPT::MESSAGE,
				'post_title'   => sprintf(
					/* translators: 1 name, 2 subject. */
					__( '%1$s — %2$s', 'crowned-by-zohbug-companion' ),
					$name,
					$subject ?: __( 'Contact', 'crowned-by-zohbug-companion' )
				),
				'post_status'  => 'private',
				'post_content' => $message,
				'meta_input'   => array(
					'_cbz_email'   => $email,
					'_cbz_phone'   => $this->field( 'phone' ),
					'_cbz_kind'    => 'contact',
					'_cbz_subject' => $subject,
				),
			)
		);

		$this->notify(
			sprintf( /* translators: name. */ __( '[Crowned by Zohbug] Contact from %s', 'crowned-by-zohbug-companion' ), $name ),
			$message . "\n\n---\n" . $name . ' <' . $email . '>' . ( $this->field( 'phone' ) ? ' · ' . $this->field( 'phone' ) : '' ),
			$email, $name
		);

		$this->redirect( $refer, 'contact', 'sent' );
	}

	/**
	 * Newsletter signup.
	 */
	public function handle_cbz_newsletter() {
		$refer = wp_get_referer() ? wp_get_referer() : home_url( '/' );
		$email = $this->field( 'cbz_newsletter_email', 'sanitize_email' );
		if ( ! is_email( $email ) ) {
			$this->redirect( $refer, 'newsletter', 'invalid' );
		}
		wp_insert_post(
			array(
				'post_type'   => CBZ_Companion_CPT::MESSAGE,
				'post_title'  => sprintf( /* translators: email. */ __( 'Newsletter: %s', 'crowned-by-zohbug-companion' ), $email ),
				'post_status' => 'private',
				'meta_input'  => array( '_cbz_email' => $email, '_cbz_kind' => 'newsletter' ),
			)
		);
		$this->redirect( $refer, 'newsletter', 'signed' );
	}

	/* Helpers ---------------------------------------------------------------- */

	/**
	 * Read + sanitise a posted field.
	 *
	 * @param string   $key Field.
	 * @param callable $sanitizer Sanitizer.
	 * @return string
	 */
	private function field( $key, $sanitizer = 'sanitize_text_field' ) {
		if ( ! isset( $_POST[ $key ] ) ) { // phpcs:ignore WordPress.Security.NonceVerification
			return '';
		}
		$value = wp_unslash( $_POST[ $key ] ); // phpcs:ignore WordPress.Security.NonceVerification
		return is_callable( $sanitizer ) ? call_user_func( $sanitizer, $value ) : sanitize_text_field( $value );
	}

	/**
	 * Build a plain-text summary of custom order fields.
	 *
	 * @param string $name Name.
	 * @param string $email Email.
	 * @param string $phone Phone.
	 * @param array  $meta Meta.
	 * @return string
	 */
	private function summary( $name, $email, $phone, $meta ) {
		$lines = array( "Name: $name", "Email: $email", "Phone: $phone" );
		foreach ( $meta as $k => $v ) {
			if ( '_cbz_email' === $k || '_cbz_phone' === $k || '_cbz_status' === $k || '' === $v ) {
				continue;
			}
			$label   = ucwords( str_replace( '_cbz_', '', $k ) );
			$lines[] = "$label: $v";
		}
		return implode( "\n", $lines );
	}

	/**
	 * Email the store address if configured.
	 *
	 * @param string $subject Subject.
	 * @param string $body Body.
	 * @param string $reply_email Reply-to email.
	 * @param string $reply_name Reply-to name.
	 */
	private function notify( $subject, $body, $reply_email = '', $reply_name = '' ) {
		$to = CBZ_Companion_Settings::get( 'email' ) ?: get_option( 'admin_email' );
		$headers = array();
		if ( $reply_email && is_email( $reply_email ) ) {
			$headers[] = 'Reply-To: ' . $reply_name . ' <' . $reply_email . '>';
		}
		if ( $to ) {
			wp_mail( $to, $subject, $body, $headers );
		}
	}

	/**
	 * Redirect back with a status query var.
	 *
	 * @param string $refer Referrer.
	 * @param string $kind Form kind.
	 * @param string $status Status.
	 */
	private function redirect( $refer, $kind, $status ) {
		wp_safe_redirect( add_query_arg( 'cbz_' . $kind, $status, $refer ) );
		exit;
	}
}
