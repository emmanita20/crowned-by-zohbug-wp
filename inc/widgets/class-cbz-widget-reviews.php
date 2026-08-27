<?php
/**
 * Elementor widget: customer reviews / testimonials.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Testimonials grid with star ratings.
 */
class CBZ_Widget_Reviews extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-reviews';
	}

	public function get_title() {
		return __( 'CBZ Reviews', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-review';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Reviews', 'crowned-by-zohbug-wp' ) ) );
		$this->add_eyebrow_control( $this, 'eyebrow', __( 'Queen Testimonials', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Crowned &amp; Adored', 'crowned-by-zohbug-wp' ) );

		$repeater = new \Elementor\Repeater();
		$repeater->add_control( 'name', array( 'label' => __( 'Name', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$repeater->add_control( 'location', array( 'label' => __( 'Location', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$repeater->add_control( 'date', array( 'label' => __( 'Date', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT, 'default' => 'August 2026' ) );
		$repeater->add_control(
			'rating',
			array(
				'label'   => __( 'Rating', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::NUMBER,
				'min'     => 1,
				'max'     => 5,
				'default' => 5,
			)
		);
		$repeater->add_control( 'text', array( 'label' => __( 'Review', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXTAREA, 'rows' => 4 ) );
		$repeater->add_control(
			'verified',
			array(
				'label'        => __( 'Verified purchase', 'crowned-by-zohbug-wp' ),
				'type'         => \Elementor\Controls_Manager::SWITCHER,
				'return_value' => 'yes',
				'default'      => 'yes',
			)
		);

		$this->add_control(
			'reviews',
			array(
				'label'       => __( 'Testimonials', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => array(
					array( 'name' => 'Amara O.', 'location' => 'Lagos', 'rating' => 5, 'text' => 'The lace melted instantly and the hair is genuinely full from root to tip. I ordered on Monday and wore her to a wedding that weekend.' ),
					array( 'name' => 'Chiamaka N.', 'location' => 'Abuja', 'rating' => 5, 'text' => 'My Sovereign body wave is the best wig I have ever owned — three months in and zero shedding. Worth every naira.' ),
					array( 'name' => 'Sarah M.', 'location' => 'Toronto', 'rating' => 5, 'text' => 'International DHL delivery was fast and tracked. The custom colour matched my reference photos perfectly.' ),
				),
				'title_field' => '{{{ name }}} · {{{ location }}}',
			)
		);

		$this->add_button_control( $this, 'primary', __( 'Read all reviews', 'crowned-by-zohbug-wp' ) );
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="section section--soft cbz-reviews">
			<div class="container">
				<?php $this->render_section_head( $s, 'eyebrow', 'title', '' ); ?>
				<div class="reviews-grid">
					<?php foreach ( $s['reviews'] as $r ) : ?>
						<article class="review-card">
							<div class="review-card__head">
								<span class="avatar" aria-hidden="true"><?php echo esc_html( strtoupper( mb_substr( $r['name'], 0, 1 ) ) ); ?></span>
								<div>
									<span class="review-card__name"><?php echo esc_html( $r['name'] ); ?></span>
									<div class="review-card__meta"><?php echo esc_html( $r['location'] ); ?> · <?php echo esc_html( $r['date'] ); ?></div>
								</div>
							</div>
							<span class="stars" role="img" aria-label="<?php echo esc_attr( sprintf( /* translators: rating. */ __( 'Rated %s out of 5', 'crowned-by-zohbug-wp' ), $r['rating'] ) ); ?>">
								<span class="stars__bg" aria-hidden="true">★★★★★</span>
								<span class="stars__fill" aria-hidden="true" style="width:<?php echo esc_attr( ( (int) $r['rating'] / 5 ) * 100 ); ?>%">★★★★★</span>
							</span>
							<p class="review-card__text"><?php echo esc_html( $r['text'] ); ?></p>
							<?php if ( 'yes' === $r['verified'] ) : ?>
								<div class="review-card__foot"><span class="review-card__verified">
									<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4.5 12.5 5 5 10-11"/></svg>
									<?php esc_html_e( 'Verified purchase', 'crowned-by-zohbug-wp' ); ?></span>
								</div>
							<?php endif; ?>
						</article>
					<?php endforeach; ?>
				</div>
				<?php if ( ! empty( $s['primary_label'] ) ) : ?>
					<div class="section-foot"><?php $this->render_button( $s, 'primary' ); ?></div>
				<?php endif; ?>
			</div>
		</section>
		<?php
	}
}
