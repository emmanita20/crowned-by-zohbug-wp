<?php
/**
 * Elementor widget: full-bleed call-to-action band.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Final CTA over a background image.
 */
class CBZ_Widget_Cta extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-cta';
	}

	public function get_title() {
		return __( 'CBZ Call to Action', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-call-to-action';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Call to Action', 'crowned-by-zohbug-wp' ) ) );
		$this->add_control(
			'background',
			array(
				'label'   => __( 'Background image', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::MEDIA,
				'default' => array( 'url' => cbz_asset( 'assets/images/editorial/final-cta.jpg' ) ),
			)
		);
		$this->add_eyebrow_control( $this, 'eyebrow', __( 'Ready to reign?', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Your Crown is Waiting', 'crowned-by-zohbug-wp' ) );
		$this->add_lede_control( $this, 'lede', __( 'Free Lagos delivery on orders over ₦300,000 · Worldwide DHL shipping available.', 'crowned-by-zohbug-wp' ) );
		$this->add_button_control( $this, 'primary', __( 'Shop Now', 'crowned-by-zohbug-wp' ) );
		$this->add_button_control( $this, 'secondary', __( 'Talk to a Stylist', 'crowned-by-zohbug-wp' ) );
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="final-cta cbz-cta">
			<div class="final-cta__media" aria-hidden="true">
				<img src="<?php echo esc_url( $s['background']['url'] ?? '' ); ?>" alt="" loading="lazy">
			</div>
			<div class="container final-cta__inner reveal">
				<?php if ( ! empty( $s['eyebrow'] ) ) : ?><p class="eyebrow centered"><?php echo esc_html( $s['eyebrow'] ); ?></p><?php endif; ?>
				<h2><?php echo wp_kses_post( $s['title'] ); ?></h2>
				<?php if ( ! empty( $s['lede'] ) ) : ?><p><?php echo wp_kses_post( $s['lede'] ); ?></p><?php endif; ?>
				<div class="cluster cluster--center">
					<?php
					$this->render_button( $s, 'primary', 'btn--lg' );
					$this->render_button( $s, 'secondary', 'btn--lg' );
					?>
				</div>
			</div>
		</section>
		<?php
	}
}
