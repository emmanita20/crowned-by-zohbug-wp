<?php
/**
 * Elementor widget: social profile icons.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Row of brand social links.
 */
class CBZ_Widget_Social extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-social';
	}

	public function get_title() {
		return __( 'CBZ Social Icons', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-social-icons';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Social Links', 'crowned-by-zohbug-wp' ) ) );

		$defaults = array(
			array( 'network' => 'instagram', 'url' => 'https://www.instagram.com/crownedbyzobug' ),
			array( 'network' => 'tiktok', 'url' => 'https://www.tiktok.com/@crownedbyzobug' ),
			array( 'network' => 'facebook', 'url' => 'https://www.facebook.com/crownedbyzohbug' ),
			array( 'network' => 'chat', 'url' => 'https://wa.me/2348105550142' ),
			array( 'network' => 'mail', 'url' => 'mailto:hello@crownedbyzohbug.com' ),
		);

		$repeater = new \Elementor\Repeater();
		$repeater->add_control(
			'network',
			array(
				'label'   => __( 'Network', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => array(
					'instagram' => __( 'Instagram', 'crowned-by-zohbug-wp' ),
					'tiktok'    => __( 'TikTok', 'crowned-by-zohbug-wp' ),
					'facebook'  => __( 'Facebook', 'crowned-by-zohbug-wp' ),
					'chat'      => __( 'WhatsApp', 'crowned-by-zohbug-wp' ),
					'mail'      => __( 'Email', 'crowned-by-zohbug-wp' ),
				),
				'default' => 'instagram',
			)
		);
		$repeater->add_control( 'url', array( 'label' => __( 'Link', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::URL ) );

		$this->add_control(
			'links',
			array(
				'label'       => __( 'Profiles', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => $defaults,
				'title_field' => '<# print(network.toUpperCase()) #>',
			)
		);
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		if ( empty( $s['links'] ) ) {
			return;
		}
		echo '<div class="footer-social cbz-social">';
		foreach ( $s['links'] as $link ) {
			$url = $link['url']['url'] ?? '';
			$net = $link['network'] ?? 'instagram';
			$external = ! empty( $link['url']['is_external'] ) || 'mail' !== $net;
			printf(
				'<a href="%1$s" %2$s aria-label="%3$s">%4$s</a>',
				esc_url( $url ),
				$external ? 'target="_blank" rel="noopener noreferrer"' : '',
				esc_attr( ucfirst( $net ) ),
				cbz_icon( $net, 18 ) // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
			);
		}
		echo '</div>';
	}
}
