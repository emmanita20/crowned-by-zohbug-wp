<?php
/**
 * Elementor widget: contact methods + contact form.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Contact info cards alongside a styled form (posts to admin-post.php).
 */
class CBZ_Widget_Contact extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-contact';
	}

	public function get_title() {
		return __( 'CBZ Contact', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-form-horizontal';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Contact', 'crowned-by-zohbug-wp' ) ) );
		$this->add_eyebrow_control( $this, 'eyebrow', __( 'We&rsquo;re Here to Help', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Talk to a <em>Stylist</em>', 'crowned-by-zohbug-wp' ) );
		$this->add_lede_control( $this, 'lede', __( 'We reply fast — usually within the hour on business days.', 'crowned-by-zohbug-wp' ) );

		$this->add_control(
			'whatsapp',
			array(
				'label'   => __( 'WhatsApp link', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::URL,
				'default' => array( 'url' => get_option( 'cbz_whatsapp', 'https://wa.me/2348105550142' ) ),
			)
		);
		$this->add_control( 'whatsapp_label', array( 'label' => __( 'WhatsApp display', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT, 'default' => '+234 810 555 0142' ) );
		$this->add_control( 'email', array( 'label' => __( 'Email', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT, 'default' => 'care@crownedbyzohbug.com' ) );
		$this->add_control( 'address', array( 'label' => __( 'Atelier address', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::WYSIWYG, 'default' => '<p>Lagos, Nigeria<br>Mon – Sat · 9:00am – 7:00pm WAT<br>Fittings by appointment</p>' ) );
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="page-band" style="margin-bottom:0;">
			<div class="container">
				<?php if ( ! empty( $s['eyebrow'] ) ) : ?><p class="eyebrow"><?php echo esc_html( $s['eyebrow'] ); ?></p><?php endif; ?>
				<h1><?php echo wp_kses_post( $s['title'] ); ?></h1>
				<?php if ( ! empty( $s['lede'] ) ) : ?><p><?php echo wp_kses_post( $s['lede'] ); ?></p><?php endif; ?>
			</div>
		</section>
		<section class="section">
			<div class="container contact-layout">
				<div class="stack-lg">
					<article class="panel contact-card">
						<span class="contact-card__icon"><?php echo cbz_icon( 'phone', 24 ); // phpcs:ignore ?></span>
						<div>
							<h3><?php esc_html_e( 'WhatsApp (fastest)', 'crowned-by-zohbug-wp' ); ?></h3>
							<p><a href="<?php echo esc_url( $s['whatsapp']['url'] ?? '#' ); ?>" target="_blank" rel="noopener"><?php echo esc_html( $s['whatsapp_label'] ); ?></a></p>
						</div>
					</article>
					<article class="panel contact-card">
						<span class="contact-card__icon"><?php echo cbz_icon( 'mail', 24 ); // phpcs:ignore ?></span>
						<div>
							<h3><?php esc_html_e( 'Email', 'crowned-by-zohbug-wp' ); ?></h3>
							<p><a href="mailto:<?php echo esc_attr( $s['email'] ); ?>"><?php echo esc_html( $s['email'] ); ?></a></p>
						</div>
					</article>
					<article class="panel contact-card">
						<span class="contact-card__icon"><?php echo cbz_icon( 'crown', 24 ); // phpcs:ignore ?></span>
						<div>
							<h3><?php esc_html_e( 'The Atelier', 'crowned-by-zohbug-wp' ); ?></h3>
							<?php echo wp_kses_post( $s['address'] ); ?>
						</div>
					</article>
				</div>
				<div class="panel panel--gold">
					<h2 class="h3-style"><?php esc_html_e( 'Send a Message', 'crowned-by-zohbug-wp' ); ?></h2>
					<p class="text-sm" style="color:var(--text-low);margin:.4rem 0 1.4rem"><?php esc_html_e( 'We reply within one business day.', 'crowned-by-zohbug-wp' ); ?></p>
					<form id="contact-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" novalidate>
						<input type="hidden" name="action" value="cbz_contact">
						<?php wp_nonce_field( 'cbz_contact', 'cbz_contact_nonce' ); ?>
						<div class="form-row">
							<div class="field">
								<label class="field__label" for="cbz-cf-name"><?php esc_html_e( 'Full name', 'crowned-by-zohbug-wp' ); ?><span class="req">*</span></label>
								<input class="form-input" id="cbz-cf-name" name="name" type="text" required>
							</div>
							<div class="field">
								<label class="field__label" for="cbz-cf-email"><?php esc_html_e( 'Email', 'crowned-by-zohbug-wp' ); ?><span class="req">*</span></label>
								<input class="form-input" id="cbz-cf-email" name="email" type="email" required>
							</div>
						</div>
						<div class="field">
							<label class="field__label" for="cbz-cf-message"><?php esc_html_e( 'Message', 'crowned-by-zohbug-wp' ); ?><span class="req">*</span></label>
							<textarea class="form-textarea" id="cbz-cf-message" name="message" rows="5" required></textarea>
						</div>
						<button class="btn btn--gold btn--block" type="submit"><?php esc_html_e( 'Send Message', 'crowned-by-zohbug-wp' ); ?></button>
					</form>
				</div>
			</div>
		</section>
		<?php
	}
}
