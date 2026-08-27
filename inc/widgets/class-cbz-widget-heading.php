<?php
/**
 * Elementor widget: section heading (eyebrow + title + lede).
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Centered or left section heading.
 */
class CBZ_Widget_Heading extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-heading';
	}

	public function get_title() {
		return __( 'CBZ Section Heading', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-heading';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Heading', 'crowned-by-zohbug-wp' ) ) );
		$this->add_eyebrow_control( $this, 'eyebrow', __( 'The Royal Collection', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Crowned Favourites', 'crowned-by-zohbug-wp' ) );
		$this->add_lede_control( $this, 'lede', __( 'Our most-loved units — hand-finished and ready to reign.', 'crowned-by-zohbug-wp' ) );
		$this->add_control(
			'align',
			array(
				'label'   => __( 'Alignment', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::CHOOSE,
				'options' => array(
					'center' => array( 'title' => __( 'Center', 'crowned-by-zohbug-wp' ), 'icon' => 'eicon-text-align-center' ),
					'left'   => array( 'title' => __( 'Left', 'crowned-by-zohbug-wp' ), 'icon' => 'eicon-text-align-left' ),
				),
				'default' => 'center',
				'toggle'  => false,
			)
		);
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<div class="cbz-heading-widget">
			<?php $this->render_section_head( $s, 'eyebrow', 'title', 'lede', 'left' === $s['align'] ); ?>
		</div>
		<?php
	}
}
