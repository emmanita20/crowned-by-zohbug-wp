<?php
/**
 * Elementor widget: announcement bar.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Announcement bar widget.
 */
class CBZ_Widget_Announcement extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-announcement';
	}

	public function get_title() {
		return __( 'Announcement Bar', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-alert';
	}

	public function get_categories() {
		return array( 'cbz' );
	}

	protected function register_controls() {
		$this->start_controls_section(
			'content',
			array( 'label' => __( 'Announcement', 'crowned-by-zohbug-wp' ) )
		);

		$this->add_control(
			'lead',
			array(
				'label'   => __( 'Message', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Free shipping on selected orders', 'crowned-by-zohbug-wp' ),
			)
		);

		$this->add_control(
			'link_label',
			array(
				'label'   => __( 'Link label', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Shop the Crown Collection', 'crowned-by-zohbug-wp' ),
			)
		);

		$this->add_control(
			'link_url',
			array(
				'label'   => __( 'Link URL', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::URL,
				'default' => array( 'url' => '#' ),
			)
		);

		$this->end_controls_section();
	}

	protected function render() {
		$settings = $this->get_settings_for_display();
		$url      = $settings['link_url']['url'] ?? '#';
		?>
		<div class="announcement" role="region" aria-label="<?php esc_attr_e( 'Store announcement', 'crowned-by-zohbug-wp' ); ?>" data-announcement>
			<p>
				<?php echo esc_html( strtoupper( $settings['lead'] ) ); ?>
				<?php if ( $settings['link_label'] ) : ?>
					<a href="<?php echo esc_url( $url ); ?>"><?php echo esc_html( strtoupper( $settings['link_label'] ) ); ?></a>
				<?php endif; ?>
			</p>
			<button class="announcement__close" type="button" data-announcement-close
				aria-label="<?php esc_attr_e( 'Dismiss announcement', 'crowned-by-zohbug-wp' ); ?>">&times;</button>
		</div>
		<?php
	}
}
