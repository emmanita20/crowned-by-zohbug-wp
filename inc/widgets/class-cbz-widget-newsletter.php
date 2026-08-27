<?php
/**
 * Elementor widget: newsletter / Crown Club signup.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Newsletter band with an email field. Posts to admin-post.php when a
 * companion plugin/mail integration handles it; degrades gracefully.
 */
class CBZ_Widget_Newsletter extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-newsletter';
	}

	public function get_title() {
		return __( 'CBZ Newsletter', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-email-field';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Newsletter', 'crowned-by-zohbug-wp' ) ) );
		$this->add_title_control( $this, 'title', __( 'Join the Crown Club', 'crowned-by-zohbug-wp' ) );
		$this->add_lede_control( $this, 'lede', __( 'Be first to see new drops, private sales and care tips — enjoy 10% off your first order with code CROWN10.', 'crowned-by-zohbug-wp' ) );
		$this->add_control(
			'button_label',
			array(
				'label'   => __( 'Button label', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Subscribe', 'crowned-by-zohbug-wp' ),
			)
		);
		$this->add_control(
			'placeholder',
			array(
				'label'   => __( 'Input placeholder', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Your email address', 'crowned-by-zohbug-wp' ),
			)
		);
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="section section--tight newsletter cbz-newsletter">
			<div class="container container--narrow reveal">
				<h2><?php echo wp_kses_post( $s['title'] ); ?></h2>
				<p><?php echo wp_kses_post( $s['lede'] ); ?></p>
				<form class="newsletter__form js-newsletter" method="post">
					<label class="visually-hidden" for="cbz-news-<?php echo esc_attr( $this->get_id() ); ?>"><?php esc_html_e( 'Email address', 'crowned-by-zohbug-wp' ); ?></label>
					<input class="form-input" id="cbz-news-<?php echo esc_attr( $this->get_id() ); ?>" type="email" name="cbz_newsletter_email" placeholder="<?php echo esc_attr( $s['placeholder'] ); ?>" required>
					<button class="btn btn--gold" type="submit"><?php echo esc_html( $s['button_label'] ); ?></button>
				</form>
			</div>
		</section>
		<?php
	}
}
