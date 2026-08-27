<?php
/**
 * Elementor widget: Hero banner.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Full-bleed hero with background image, eyebrow, title, lede and CTAs.
 */
class CBZ_Widget_Hero extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-hero';
	}

	public function get_title() {
		return __( 'CBZ Hero', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-banner';
	}

	protected function register_controls() {
		$this->start_controls_section(
			'content',
			array( 'label' => __( 'Hero', 'crowned-by-zohbug-wp' ) )
		);

		$this->add_control(
			'background',
			array(
				'label'   => __( 'Background image', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::MEDIA,
				'default' => array( 'url' => cbz_asset( 'assets/images/editorial/hero.jpg' ) ),
			)
		);

		$this->add_eyebrow_control( $this, 'eyebrow', __( 'Hand-finished in Lagos · Worn worldwide', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Every Queen<br>Deserves a <em>Crown</em>', 'crowned-by-zohbug-wp' ), __( 'Headline', 'crowned-by-zohbug-wp' ) );
		$this->add_lede_control( $this, 'lede', __( 'Premium virgin human hair wigs — HD lace frontals, closures and glueless units crafted to melt invisibly and last for years.', 'crowned-by-zohbug-wp' ) );

		$this->add_button_control( $this, 'primary', __( 'Shop the Collection', 'crowned-by-zohbug-wp' ) );
		$this->add_button_control( $this, 'secondary', __( 'Design a Custom Crown', 'crowned-by-zohbug-wp' ) );

		$repeater = new \Elementor\Repeater();
		$repeater->add_control( 'text', array( 'label' => __( 'Badge', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$this->add_control(
			'badges',
			array(
				'label'       => __( 'Trust badges', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => array(
					array( 'text' => __( '100% virgin hair', 'crowned-by-zohbug-wp' ) ),
					array( 'text' => __( 'HD invisible lace', 'crowned-by-zohbug-wp' ) ),
					array( 'text' => __( '24-hour dispatch', 'crowned-by-zohbug-wp' ) ),
				),
				'title_field' => '{{{ text }}}',
			)
		);

		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		$bg = $s['background']['url'] ?? cbz_asset( 'assets/images/editorial/hero.jpg' );
		?>
		<section class="hero cbz-hero">
			<div class="hero__media">
				<img src="<?php echo esc_url( $bg ); ?>" alt="<?php echo esc_attr( wp_strip_all_tags( $s['title'] ) ); ?>" fetchpriority="high">
			</div>
			<div class="hero__inner container">
				<?php if ( ! empty( $s['eyebrow'] ) ) : ?>
					<p class="eyebrow"><?php echo esc_html( $s['eyebrow'] ); ?></p>
				<?php endif; ?>
				<h1 class="hero__title"><?php echo wp_kses_post( $s['title'] ); ?></h1>
				<?php if ( ! empty( $s['lede'] ) ) : ?>
					<p class="hero__sub"><?php echo wp_kses_post( $s['lede'] ); ?></p>
				<?php endif; ?>
				<div class="hero__actions">
					<?php $this->render_button( $s, 'primary', 'btn--lg' ); ?>
					<?php $this->render_button( $s, 'secondary', 'btn--lg' ); ?>
				</div>
				<?php if ( ! empty( $s['badges'] ) ) : ?>
					<div class="hero__usp">
						<?php foreach ( $s['badges'] as $b ) : ?>
							<span><?php echo cbz_icon( 'check', 13 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( $b['text'] ); ?></span>
						<?php endforeach; ?>
					</div>
				<?php endif; ?>
			</div>
		</section>
		<?php
	}
}
