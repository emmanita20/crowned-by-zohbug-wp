<?php
/**
 * Elementor widget: lookbook / image masonry.
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Masonry gallery of shoppable-looking tiles.
 */
class CBZ_Widget_Lookbook extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-lookbook';
	}

	public function get_title() {
		return __( 'CBZ Lookbook Gallery', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-gallery-masonry';
	}

	protected function register_controls() {
		$this->start_controls_section( 'content', array( 'label' => __( 'Lookbook', 'crowned-by-zohbug-wp' ) ) );
		$this->add_eyebrow_control( $this, 'eyebrow', __( 'The Lookbook', 'crowned-by-zohbug-wp' ) );
		$this->add_title_control( $this, 'title', __( 'Crowns in the Wild', 'crowned-by-zohbug-wp' ) );
		$this->add_lede_control( $this, 'lede', __( 'Every look is shoppable — tap a tile to meet the crown behind it.', 'crowned-by-zohbug-wp' ) );

		$repeater = new \Elementor\Repeater();
		$repeater->add_control( 'image', array( 'label' => __( 'Image', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::MEDIA ) );
		$repeater->add_control( 'tag', array( 'label' => __( 'Category tag', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$repeater->add_control( 'caption', array( 'label' => __( 'Caption', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::TEXT ) );
		$repeater->add_control(
			'tall',
			array(
				'label'        => __( 'Tall tile', 'crowned-by-zohbug-wp' ),
				'type'         => \Elementor\Controls_Manager::SWITCHER,
				'return_value' => 'yes',
			)
		);
		$repeater->add_control( 'link', array( 'label' => __( 'Link', 'crowned-by-zohbug-wp' ), 'type' => \Elementor\Controls_Manager::URL ) );

		$this->add_control(
			'tiles',
			array(
				'label'       => __( 'Tiles', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::REPEATER,
				'fields'      => $repeater->get_controls(),
				'default'     => $this->default_tiles(),
				'title_field' => '{{{ tag }}} — {{{ caption }}}',
			)
		);
		$this->end_controls_section();
	}

	/**
	 * Defaults referencing bundled lookbook images.
	 */
	private function default_tiles() {
		$map = array(
			array( 'look-straight.jpg', 'Straight', 'Sleek Authority' ),
			array( 'look-bodywave.jpg', 'Body Wave', 'Golden Hour Waves' ),
			array( 'look-curly.jpg', 'Curly', 'Crown in Full Bloom' ),
			array( 'look-deepwave.jpg', 'Deep Wave', 'Rippled Riches' ),
			array( 'look-bridal.jpg', 'Bridal', 'The Aisle Crown' ),
			array( 'look-glueless.jpg', 'Glueless', 'Sixty-Second Glam' ),
		);
		$out = array();
		foreach ( $map as $i => $m ) {
			$out[] = array(
				'image'   => array( 'url' => cbz_asset( 'assets/images/lookbook/' . $m[0] ) ),
				'tag'     => $m[1],
				'caption' => $m[2],
				'tall'    => $i % 2 ? 'yes' : '',
			);
		}
		return $out;
	}

	protected function render() {
		$s = $this->get_settings_for_display();
		?>
		<section class="section cbz-lookbook">
			<div class="container">
				<?php $this->render_section_head( $s, 'eyebrow', 'title', 'lede' ); ?>
				<div class="masonry">
					<?php
					foreach ( $s['tiles'] as $i => $tile ) :
						$url = $tile['link']['url'] ?? '#';
						$href = '#' !== $url ? esc_url( $url ) : '#';
						?>
						<a class="masonry__item" href="<?php echo esc_url( $href ); ?>" <?php echo '#' !== $href ? '' : 'aria-disabled="true"'; ?>>
							<img src="<?php echo esc_url( $tile['image']['url'] ?? '' ); ?>" alt="<?php echo esc_attr( $tile['caption'] ); ?>" loading="lazy">
							<span class="masonry__overlay">
								<span class="masonry__tag"><?php echo esc_html( strtoupper( $tile['tag'] ) ); ?></span>
								<span class="masonry__caption"><?php echo esc_html( $tile['caption'] ); ?></span>
								<span class="masonry__shop"><?php esc_html_e( 'Shop this look →', 'crowned-by-zohbug-wp' ); ?></span>
							</span>
						</a>
					<?php endforeach; ?>
				</div>
			</div>
		</section>
		<?php
	}
}
