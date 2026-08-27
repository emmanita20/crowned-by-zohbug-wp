<?php
/**
 * Shortcodes for embedding forms and brand elements in the block editor
 * or via Elementor shortcode widgets.
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Shortcode provider.
 */
class CBZ_Companion_Shortcodes {

	/**
	 * Register shortcodes.
	 */
	public function __construct() {
		add_shortcode( 'cbz_whatsapp', array( $this, 'whatsapp' ) );
		add_shortcode( 'cbz_contact_form', array( $this, 'contact_form' ) );
		add_shortcode( 'cbz_custom_order_form', array( $this, 'custom_order_form' ) );
		add_shortcode( 'cbz_announcement', array( $this, 'announcement' ) );
	}

	/**
	 * [cbz_whatsapp label="Chat with us"]
	 *
	 * @param array $atts Attributes.
	 * @return string
	 */
	public function whatsapp( $atts ) {
		$a   = shortcode_atts(
			array(
				'label' => __( 'Chat on WhatsApp', 'crowned-by-zohbug-companion' ),
				'style' => 'btn btn--gold',
			),
			$atts
		);
		$wa  = CBZ_Companion_Settings::get( 'whatsapp' );
		$url = $wa . ( str_contains( $wa, '?' ) ? '&' : '?' ) . 'text=' . rawurlencode( __( 'Hello Crowned by Zohbug 👑', 'crowned-by-zohbug-companion' ) );
		return sprintf(
			'<a class="%1$s" href="%2$s" target="_blank" rel="noopener noreferrer">%3$s</a>',
			esc_attr( $a['style'] ),
			esc_url( $url ),
			esc_html( $a['label'] )
		);
	}

	/**
	 * Announcement bar.
	 *
	 * @return string
	 */
	public function announcement() {
		$text = CBZ_Companion_Settings::get( 'announcement' );
		if ( ! $text ) {
			return '';
		}
		ob_start();
		?>
		<div class="announcement" role="region" aria-label="<?php esc_attr_e( 'Store announcement', 'crowned-by-zohbug-companion' ); ?>">
			<p><?php echo esc_html( strtoupper( $text ) ); ?></p>
		</div>
		<?php
		return ob_get_clean();
	}

	/**
	 * Contact form shortcode.
	 *
	 * @return string
	 */
	public function contact_form() {
		ob_start();
		?>
		<form class="cbz-shortcode-form panel panel--gold" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="cbz_contact">
			<?php wp_nonce_field( 'cbz_contact', 'cbz_contact_nonce' ); ?>
			<div class="form-row">
				<div class="field">
					<label class="field__label" for="cbz-sc-name"><?php esc_html_e( 'Full name', 'crowned-by-zohbug-companion' ); ?><span class="req">*</span></label>
					<input class="form-input" id="cbz-sc-name" name="name" type="text" required>
				</div>
				<div class="field">
					<label class="field__label" for="cbz-sc-email"><?php esc_html_e( 'Email', 'crowned-by-zohbug-companion' ); ?><span class="req">*</span></label>
					<input class="form-input" id="cbz-sc-email" name="email" type="email" required>
				</div>
			</div>
			<div class="field">
				<label class="field__label" for="cbz-sc-message"><?php esc_html_e( 'Message', 'crowned-by-zohbug-companion' ); ?><span class="req">*</span></label>
				<textarea class="form-textarea" id="cbz-sc-message" name="message" rows="5" required></textarea>
			</div>
			<button class="btn btn--gold btn--block" type="submit"><?php esc_html_e( 'Send Message', 'crowned-by-zohbug-companion' ); ?></button>
		</form>
		<?php
		return ob_get_clean();
	}

	/**
	 * Custom order wizard shortcode (fields the atelier needs).
	 *
	 * @return string
	 */
	public function custom_order_form() {
		ob_start();
		?>
		<form class="cbz-shortcode-form panel panel--gold" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="cbz_custom_order">
			<?php wp_nonce_field( 'cbz_custom_order', 'cbz_custom_order_nonce' ); ?>

			<h2 class="h3-style"><?php esc_html_e( 'Design your crown', 'crowned-by-zohbug-companion' ); ?></h2>
			<p class="text-sm" style="color:var(--text-low);margin-bottom:1.2rem;"><?php esc_html_e( 'Tell us your specs — we quote within 24 hours.', 'crowned-by-zohbug-companion' ); ?></p>

			<div class="form-row">
				<div class="field"><label class="field__label" for="cbz-co-first"><?php esc_html_e( 'First name', 'crowned-by-zohbug-companion' ); ?><span class="req">*</span></label><input class="form-input" id="cbz-co-first" name="first_name" type="text" required></div>
				<div class="field"><label class="field__label" for="cbz-co-last"><?php esc_html_e( 'Last name', 'crowned-by-zohbug-companion' ); ?><span class="req">*</span></label><input class="form-input" id="cbz-co-last" name="last_name" type="text" required></div>
			</div>
			<div class="form-row">
				<div class="field"><label class="field__label" for="cbz-co-email"><?php esc_html_e( 'Email', 'crowned-by-zohbug-companion' ); ?><span class="req">*</span></label><input class="form-input" id="cbz-co-email" name="email" type="email" required></div>
				<div class="field"><label class="field__label" for="cbz-co-phone"><?php esc_html_e( 'Phone / WhatsApp', 'crowned-by-zohbug-companion' ); ?></label><input class="form-input" id="cbz-co-phone" name="phone" type="tel"></div>
			</div>
			<div class="form-row form-row--3">
				<div class="field">
					<label class="field__label" for="cbz-co-type"><?php esc_html_e( 'Wig type', 'crowned-by-zohbug-companion' ); ?></label>
					<select class="form-select" id="cbz-co-type" name="type">
						<option>HD Lace Frontal</option><option>HD Lace Closure</option><option>Glueless</option>
					</select>
				</div>
				<div class="field">
					<label class="field__label" for="cbz-co-texture"><?php esc_html_e( 'Texture', 'crowned-by-zohbug-companion' ); ?></label>
					<select class="form-select" id="cbz-co-texture" name="texture">
						<option>Straight</option><option>Body Wave</option><option>Deep Wave</option><option>Curly</option>
					</select>
				</div>
				<div class="field">
					<label class="field__label" for="cbz-co-length"><?php esc_html_e( 'Length', 'crowned-by-zohbug-companion' ); ?></label>
					<select class="form-select" id="cbz-co-length" name="length">
						<?php foreach ( array( 14, 16, 18, 20, 22, 24, 26, 28, 30 ) as $l ) : ?>
							<option value="<?php echo esc_attr( $l ); ?> inches"><?php echo esc_html( $l ); ?>″</option>
						<?php endforeach; ?>
					</select>
				</div>
			</div>
			<div class="form-row form-row--3">
				<div class="field">
					<label class="field__label" for="cbz-co-density"><?php esc_html_e( 'Density', 'crowned-by-zohbug-companion' ); ?></label>
					<select class="form-select" id="cbz-co-density" name="density">
						<option>150%</option><option selected>180%</option><option>200%</option><option>250%</option>
					</select>
				</div>
				<div class="field">
					<label class="field__label" for="cbz-co-lace"><?php esc_html_e( 'Lace', 'crowned-by-zohbug-companion' ); ?></label>
					<select class="form-select" id="cbz-co-lace" name="lace">
						<option>HD Transparent</option><option>HD Brown</option><option>Pre-cut HD</option>
					</select>
				</div>
				<div class="field">
					<label class="field__label" for="cbz-co-color"><?php esc_html_e( 'Colour', 'crowned-by-zohbug-companion' ); ?></label>
					<select class="form-select" id="cbz-co-color" name="color">
						<option>Natural Black (1B)</option><option>Dark Brown (4)</option><option>Honey Blonde</option><option>Burgundy</option>
					</select>
				</div>
			</div>
			<div class="field">
				<label class="field__label" for="cbz-co-notes"><?php esc_html_e( 'Notes / customisations', 'crowned-by-zohbug-companion' ); ?></label>
				<textarea class="form-textarea" id="cbz-co-notes" name="notes" rows="4" placeholder="<?php esc_attr_e( 'Plucked hairline, bleached knots, custom colour, occasion…', 'crowned-by-zohbug-companion' ); ?>"></textarea>
			</div>
			<button class="btn btn--gold btn--block" type="submit"><?php esc_html_e( 'Request a Quote', 'crowned-by-zohbug-companion' ); ?></button>
		</form>
		<?php
		return ob_get_clean();
	}
}
