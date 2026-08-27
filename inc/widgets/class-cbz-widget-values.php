<?php
/**
 * Elementor widget: brand value pillars.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Values / pillars widget.
 */
class CBZ_Widget_Values extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-values';
	}

	public function get_title() {
		return __( 'CBZ Brand Values', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-icon-box';
	}

	public function get_categories() {
		return array( 'cbz' );
	}

	protected function register_controls() {
		$this->start_controls_section(
			'content',
			array( 'label' => __( 'Brand Values', 'crowned-by-zohbug-wp' ) )
		);

		$this->add_control(
			'eyebrow',
			array(
				'label'   => __( 'Eyebrow label', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Why Crowned by Zohbug', 'crowned-by-zohbug-wp' ),
			)
		);

		$repeater = new \Elementor\Repeater();
		$repeater->add_control(
			'icon',
			array(
				'label'   => __( 'Icon name', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => array(
					'shield'   => __( 'Shield (authentic)', 'crowned-by-zohbug-wp' ),
					'gem'      => __( 'Gem (HD lace)', 'crowned-by-zohbug-wp' ),
					'truck'    => __( 'Truck (delivery)', 'crowned-by-zohbug-wp' ),
					'scissors' => __( 'Scissors (bespoke)', 'crowned-by-zohbug-wp' ),
					'crown'    => __( 'Crown', 'crowned-by-zohbug-wp' ),
					'heart'    => __( 'Heart', 'crowned-by-zohbug-wp' ),
				),
				'default' => 'shield',
			)
		);
		$repeater->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Authentic Virgin Hair', 'crowned-by-zohbug-wp' ),
			)
		);
		$repeater->add_control(
			'text',
			array(
				'label' => __( 'Text', 'crowned-by-zohbug-wp' ),
				'type'  => \Elementor\Controls_Manager::TEXTAREA,
			)
		);

		$this->add_control(
			'items',
			array(
				'label'       => __( 'Values', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => array(
					array(
						'icon'  => 'shield',
						'title' => __( 'Authentic Virgin Hair', 'crowned-by-zohbug-wp' ),
						'text'  => __( 'Double-drawn, cuticle-aligned human hair with zero synthetic blends — full from root to tip.', 'crowned-by-zohbug-wp' ),
					),
					array(
						'icon'  => 'gem',
						'title' => __( 'Invisible HD Lace', 'crowned-by-zohbug-wp' ),
						'text'  => __( 'Pre-plucked hairlines with bleached knots that melt into every skin tone.', 'crowned-by-zohbug-wp' ),
					),
					array(
						'icon'  => 'truck',
						'title' => __( 'Fast, Insured Delivery', 'crowned-by-zohbug-wp' ),
						'text'  => __( 'Same-day dispatch in Lagos, 2–5 days nationwide and DHL worldwide.', 'crowned-by-zohbug-wp' ),
					),
				),
				'title_field' => '{{{ title }}}',
			)
		);

		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="section section--tight">
			<div class="container">
				<?php cbz_section_head( $s['eyebrow'] ); ?>
				<div class="value-grid">
					<?php foreach ( $s['items'] as $item ) : ?>
						<article class="value-card">
							<span class="value-card__icon" aria-hidden="true"><?php echo cbz_icon( $item['icon'], 26 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span>
							<h3><?php echo esc_html( $item['title'] ); ?></h3>
							<p><?php echo esc_html( $item['text'] ); ?></p>
						</article>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
		<?php
	}
}
