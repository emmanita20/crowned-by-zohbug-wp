<?php
/**
 * Elementor widget: product grid (WooCommerce best sellers / featured / latest).
 *
 * @package Crowned_by_Zohbug
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Product grid widget.
 */
class CBZ_Widget_Product_Grid extends CBZ_Widget_Base {

	public function get_name() {
		return 'cbz-product-grid';
	}

	public function get_title() {
		return __( 'CBZ Product Grid', 'crowned-by-zohbug-wp' );
	}

	public function get_icon() {
		return 'eicon-products';
	}

	public function get_categories() {
		return array( 'cbz' );
	}

	public function get_keywords() {
		return array( 'woocommerce', 'products', 'shop', 'wigs' );
	}

	protected function register_controls() {
		$this->start_controls_section(
			'content',
			array( 'label' => __( 'Product Grid', 'crowned-by-zohbug-wp' ) )
		);

		$this->add_control(
			'eyebrow',
			array(
				'label'   => __( 'Eyebrow label', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'The Royal Collection', 'crowned-by-zohbug-wp' ),
			)
		);

		$this->add_control(
			'title',
			array(
				'label'   => __( 'Title', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::TEXT,
				'default' => __( 'Crowned Favourites', 'crowned-by-zohbug-wp' ),
			)
		);

		$this->add_control(
			'source',
			array(
				'label'   => __( 'Show', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::SELECT,
				'options' => array(
					'featured'    => __( 'Featured products', 'crowned-by-zohbug-wp' ),
					'best_seller' => __( 'Best sellers', 'crowned-by-zohbug-wp' ),
					'recent'      => __( 'Newest arrivals', 'crowned-by-zohbug-wp' ),
					'sale'        => __( 'On sale', 'crowned-by-zohbug-wp' ),
					'ids'         => __( 'Manual selection', 'crowned-by-zohbug-wp' ),
				),
				'default' => 'featured',
			)
		);

		$this->add_control(
			'ids',
			array(
				'label'       => __( 'Product IDs', 'crowned-by-zohbug-wp' ),
				'description' => __( 'Comma-separated IDs (used with "Manual selection").', 'crowned-by-zohbug-wp' ),
				'type'        => \Elementor\Controls_Manager::TEXT,
				'condition'   => array( 'source' => 'ids' ),
			)
		);

		$this->add_control(
			'count',
			array(
				'label'   => __( 'Products to show', 'crowned-by-zohbug-wp' ),
				'type'    => \Elementor\Controls_Manager::NUMBER,
				'min'     => 1,
				'max'     => 24,
				'default' => 4,
			)
		);

		$this->end_controls_section();
	}

	protected function render() {
		if ( ! function_exists( 'wc_get_products' ) ) {
			echo '<p>' . esc_html__( 'WooCommerce is required for this widget.', 'crowned-by-zohbug-wp' ) . '</p>';
			return;
		}

		$s = $this->get_settings_for_display();

		$args = array(
			'status' => 'publish',
			'limit'  => (int) $s['count'],
			'return' => 'ids',
		);

		switch ( $s['source'] ) {
			case 'best_seller':
				$args['orderby']             = 'popularity';
				$args['total_sales']         = 1;
				break;
			case 'recent':
				$args['orderby'] = 'date';
				$args['order']   = 'DESC';
				break;
			case 'sale':
				$on_sale = wc_get_product_ids_on_sale();
				$args['include'] = array_slice( $on_sale, 0, (int) $s['count'] );
				break;
			case 'ids':
				$ids = array_filter( array_map( 'absint', explode( ',', (string) $s['ids'] ) ) );
				$args['include'] = $ids;
				$args['orderby'] = 'post__in';
				break;
			case 'featured':
			default:
				$featured = wc_get_featured_product_ids();
				$args['include'] = array_slice( $featured, 0, (int) $s['count'] );
				break;
		}

		$product_ids = wc_get_products( $args );

		if ( empty( $product_ids ) ) {
			echo '<p>' . esc_html__( 'No products found.', 'crowned-by-zohbug-wp' ) . '</p>';
			return;
		}
		?>
		<section class="section">
			<div class="container">
				<?php
				cbz_section_head(
					$s['eyebrow'],
					esc_html( $s['title'] )
				);
				?>
				<ul class="product-grid products columns-4">
					<?php
					foreach ( $product_ids as $product_id ) {
						cbz_render_product_card( $product_id );
					}
					?>
				</ul>
			</div>
		</section>
		<?php
	}
}
