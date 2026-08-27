<?php
/**
 * Elementor widget: split image + text section (brand story / features).
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Two-column media + copy section.
 */
class CBZ_Widget_Split extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-split';
	}

	public function get_title() {
		return __( 'CBZ Image + Text', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-image-before-after';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Split Section', 'crowned-by-zohbug-wp' ) ) );

		$this->add_control(
			'image',
			array(
				'label'   => __( 'Image', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::MEDIA,
				'default' => array( 'url' => cbz_asset( 'assets/images/editorial/brand-story.jpg' ) ),
			)
		);
		$this->add_control(
			'reverse',
			array(
				'label'        => __( 'Image on the right', 'crowned-by-zohbug-wp' ),
				'type'         => \Elementor\Controls_Manager::SWITCHER,
				'return_value' => 'yes',
				'default'      => '',
			)
		);
		$this->add_control(
			'tone',
			array(
				'label'   => __( 'Background', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => array(
					''        => __( 'Transparent / dark', 'crowned-by-zohbug-wp' ),
					'burgundy' => __( 'Burgundy band', 'crowned-by-zohbug-wp' ),
					'cream'   => __( 'Cream band', 'crowned-by-zohbug-wp' ),
				),
				'default' => '',
			)
		);

		$this->add_eyebrow_control( $this, 'eyebrow', __( 'Our Story', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Born in Lagos.<br>Made for <em>Queens</em> everywhere.', 'crowned-by-zohbug-wp' ) );

		$this->add_control(
			'body',
			array(
				'label'   => __( 'Paragraphs', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::WYSIWYG,
				'default' => '<p>Crowned by Zohbug began with one belief: every woman deserves to feel regal without compromise. Every unit is hand-knotted by skilled artisans and quality-checked strand by strand.</p>',
			)
		);

		$repeater = new \Elementor\Repeater();
		$repeater->add_control( 'item', array( 'label' => __( 'Bullet', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$this->add_control(
			'bullets',
			array(
				'label'       => __( 'Tick list', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => array(),
				'title_field' => '{{{ item }}}',
			)
		);

		$this->add_button_control( $this, 'primary', __( 'Meet the Atelier', 'crowned-by-zohbug-wp' ) );
		$this->add_button_control( $this, 'secondary', '' );

		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		$band = $s['tone'] ? ' section section--' . $s['tone'] : ' section';
		?>
		<section class="<?php echo esc_attr( trim( $band ) ); ?> cbz-split-section">
			<div class="container split<?php echo 'yes' === $s['reverse'] ? ' split--reverse' : ''; ?>">
				<div class="split__media reveal">
					<img src="<?php echo esc_url( $s['image']['url'] ?? '' ); ?>" alt="<?php echo esc_attr( wp_strip_all_tags( $s['title'] ) ); ?>" loading="lazy">
				</div>
				<div class="split__body reveal">
					<?php if ( ! empty( $s['eyebrow'] ) ) : ?>
						<p class="eyebrow"><?php echo esc_html( $s['eyebrow'] ); ?></p>
					<?php endif; ?>
					<h2><?php echo wp_kses_post( $s['title'] ); ?></h2>
					<?php echo wp_kses_post( wpautop( $s['body'] ) ); ?>
					<?php if ( ! empty( $s['bullets'] ) ) : ?>
						<ul class="feature-list" role="list">
							<?php foreach ( $s['bullets'] as $b ) : ?>
								<li><?php echo esc_html( $b['item'] ); ?></li>
							<?php endforeach; ?>
						</ul>
					<?php endif; ?>
					<div class="cluster">
						<?php
						$this->render_button( $s, 'primary' );
						$this->render_button( $s, 'secondary' );
						?>
					</div>
				</div>
			</div>
		</section>
		<?php
	}
}
