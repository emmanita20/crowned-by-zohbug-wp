<?php
/**
 * Elementor widget: Crown Concierge chat / WhatsApp button.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Chat / concierge widget.
 */
class CBZ_Widget_Chat extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-chat';
	}

	public function get_title() {
		return __( 'Crown Concierge Chat', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-comments';
	}

	public function get_categories() {
		return array( 'cbz' );
	}

	protected function register_controls() {
		$this->start_controls_section(
			'content',
			array( 'label' => __( 'Concierge Chat', 'crowned-by-zohbug-wp' ) )
		);

		$this->add_control(
			'whatsapp',
			array(
				'label'       => __( 'WhatsApp link', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::URL,
				'default'     => array( 'url' => get_option( 'cbz_whatsapp', 'https://wa.me/2348105550142' ) ),
				'description' => __( 'Full wa.me link. Used for the "Talk to a stylist" hand-off.', 'crowned-by-zohbug-wp' ),
			)
		);

		$this->add_control(
			'label',
			array(
				'label'   => __( 'Button label', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Chat with a Stylist', 'crowned-by-zohbug-wp' ),
			)
		);

		$this->end_controls_section();
	}

	protected function render() {
		$s   = $this->get_settings_for_display();
		$url = $s['whatsapp']['url'] ?? get_option( 'cbz_whatsapp', 'https://wa.me/2348105550142' );
		$url = $url . ( str_contains( $url, '?' ) ? '&' : '?' ) . 'text=' . rawurlencode( __( 'Hello Crowned by Zohbug 👑', 'crowned-by-zohbug-wp' ) );
		?>
		<div class="cbz-chat-cta">
			<a class="btn btn--gold" href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener noreferrer">
				<?php echo cbz_icon( 'chat', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo esc_html( $s['label'] ); ?>
			</a>
		</div>
		<?php
	}
}
