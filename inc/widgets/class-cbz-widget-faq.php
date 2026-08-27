<?php
/**
 * Elementor widget: FAQ accordion (and <details>-based, no JS required).
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Accessible FAQ list using native <details>/<summary> so it works without JS.
 */
class CBZ_Widget_Faq extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-faq';
	}

	public function get_title() {
		return __( 'CBZ FAQ Accordion', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-accordion';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'FAQs', 'crowned-by-zohbug-wp' ) ) );
		$this->add_eyebrow_control( $this, 'eyebrow', __( 'Help Centre', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Frequently Asked <em>Questions</em>', 'crowned-by-zohbug-wp' ) );

		$repeater = new \Elementor\Repeater();
		$repeater->add_control( 'question', array( 'label' => __( 'Question', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$repeater->add_control( 'answer', array( 'label' => __( 'Answer', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::WYSIWYG ) );
		$repeater->add_control(
			'open',
			array(
				'label'        => __( 'Open by default', 'crowned-by-zohbug-wp' ),
				'type'         => \Elementor\Controls_Manager::SWITCHER,
				'return_value' => 'yes',
			)
		);

		$this->add_control(
			'items',
			array(
				'label'       => __( 'Questions', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => array(
					array(
						'question' => __( 'How long does delivery take?', 'crowned-by-zohbug-wp' ),
						'answer'   => __( 'Lagos: same/next business day. Nationwide: 2–5 days. International via DHL: 5–10 days, fully tracked and insured.', 'crowned-by-zohbug-wp' ),
						'open'     => 'yes',
					),
					array(
						'question' => __( 'What is your return policy?', 'crowned-by-zohbug-wp' ),
						'answer'   => __( 'Unworn units may be returned within 3 days with the lace uncut and intact. Custom orders are final sale.', 'crowned-by-zohbug-wp' ),
					),
				),
				'title_field' => '{{{ question }}}',
			)
		);
		$this->end_controls_section();
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="section cbz-faq">
			<div class="container container--narrow">
				<?php $this->render_section_head( $s, 'eyebrow', 'title', '' ); ?>
				<div class="acc">
					<?php foreach ( $s['items'] as $i => $item ) : ?>
						<details class="acc-item"<?php echo 'yes' === $item['open'] ? ' open' : ''; ?>>
							<summary class="acc-trigger" aria-expanded="<?php echo 'yes' === $item['open'] ? 'true' : 'false'; ?>">
								<span><?php echo esc_html( $item['question'] ); ?></span>
								<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
							</summary>
							<div class="acc-panel"><div><div class="acc-panel__inner"><?php echo wp_kses_post( wpautop( $item['answer'] ) ); ?></div></div></div>
						</details>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
		<?php
	}
}
