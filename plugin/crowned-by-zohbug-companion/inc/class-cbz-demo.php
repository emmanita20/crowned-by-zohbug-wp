<?php
/**
 * Demo content seeder.
 *
 * Creates the Crowned by Zohbug sample catalog (10 WooCommerce products with
 * the theme's bundled imagery, prices in NGN and featured flags) entirely from
 * PHP — no third-party importer required. Idempotent: safe to run more than
 * once (products are matched by slug). Also creates the shop's product
 * categories. Invoked by the template-kit importer and from an admin button.
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Seeds demo WooCommerce products and categories.
 */
class CBZ_Companion_Demo {

	const OPTION     = 'cbz_demo_seeded';
	const NONCE      = 'cbz_seed_demo';
	const CATS_OPTION = 'cbz_demo_cats';

	/**
	 * Hook the manual "seed" admin action.
	 */
	public function __construct() {
		add_action( 'admin_post_cbz_seed_demo', array( $this, 'handle_seed' ) );
	}

	/**
	 * The 10 demo products. Prices are in major NGN units (WooCommerce stores
	 * raw numbers; currency symbol is added by the store).
	 *
	 * @return array
	 */
	private function products() {
		return array(
			array(
				'title'   => 'The Sovereign',
				'slug'    => 'the-sovereign',
				'price'   => '485000',
				'image'   => 'product-sovereign.jpg',
				'featured'=> true,
				'cats'    => array( 'Body Wave', 'Frontals' ),
				'short'   => 'Our signature 24-inch body wave frontal — flowing, full and unforgettable. Hand-knotted on HD transparent lace with a pre-plucked, bleached hairline.',
				'desc'    => "100% unprocessed virgin human hair.\nPre-plucked hairline with bleached knots.\nDouble-drawn, cuticle-aligned from root to tip.\nCan be bleached, dyed and heat-styled.\n24-inch body wave, HD frontal.",
			),
			array(
				'title'   => 'The Monarch',
				'slug'    => 'the-monarch',
				'price'   => '320000',
				'image'   => 'product-monarch.jpg',
				'featured'=> true,
				'cats'    => array( 'Straight', 'Closures' ),
				'short'   => 'Glass-smooth straight closure wig with a flawless natural parting and a silky, shed-free finish.',
				'desc'    => "100% virgin human hair, bone straight.\n4x4 HD lace closure, natural parting.\nPre-plucked and lightly bleached knots.\nLow maintenance and heat-friendly.",
			),
			array(
				'title'   => 'Queen Aurelia',
				'slug'    => 'queen-aurelia',
				'price'   => '450000',
				'image'   => 'product-aurelia.jpg',
				'featured'=> true,
				'cats'    => array( 'Deep Wave', 'Frontals' ),
				'short'   => 'Deep, defined ripples with a richness that turns every head. A luxurious deep-wave frontal.',
				'desc'    => "Double-drawn deep wave, full density.\n13x4 HD frontal, melts into every skin tone.\nHolds its curl pattern wash after wash.\n22-inch length with bleached knots.",
			),
			array(
				'title'   => 'The Duchess',
				'slug'    => 'the-duchess',
				'price'   => '195000',
				'image'   => 'product-duchess.jpg',
				'featured'=> false,
				'cats'    => array( 'Glueless', 'Bobs' ),
				'short'   => 'A chic glueless bob — install in under a minute with adjustable straps and an elastic band.',
				'desc'    => "Ready-to-wear glueless unit.\nAdjustable straps, elastic band and combs.\nBlunt-cut bob, natural straight texture.\nPerfect for everyday elegance.",
			),
			array(
				'title'   => 'The Empress',
				'slug'    => 'the-empress',
				'price'   => '410000',
				'image'   => 'product-empress.jpg',
				'featured'=> false,
				'cats'    => array( 'Curly' ),
				'short'   => 'Bouncy, voluminous curls that spring back after every wash. Full, lush and endlessly romantic.',
				'desc'    => "Tight, defined curly pattern.\nDouble-drawn for fullness at the ends.\nHD frontal with pre-plucked hairline.\nReverts to curl after co-washing.",
			),
			array(
				'title'   => 'The Regal',
				'slug'    => 'the-regal',
				'price'   => '285000',
				'image'   => 'product-regal.jpg',
				'featured'=> false,
				'cats'    => array( 'Body Wave', 'Closures' ),
				'short'   => 'Everyday elegance — a soft body wave closure unit that is effortless and easy to maintain.',
				'desc'    => "Soft, natural body wave.\n4x4 closure with undetectable lace.\n180% density, light and comfortable.\nGreat starter crown.",
			),
			array(
				'title'   => 'The Icon',
				'slug'    => 'the-icon',
				'price'   => '540000',
				'image'   => 'product-icon.jpg',
				'featured'=> false,
				'cats'    => array( 'Straight', 'Frontals' ),
				'short'   => 'Floor-grazing glass straight frontal for maximum drama and presence.',
				'desc'    => "30-inch ultra-sleek straight.\n13x6 HD frontal, deep parting.\nDouble-drawn, zero synthetic blend.\nStatement length for special moments.",
			),
			array(
				'title'   => 'The Infinity',
				'slug'    => 'the-infinity',
				'price'   => '365000',
				'image'   => 'product-infinity.jpg',
				'featured'=> false,
				'cats'    => array( 'Deep Wave', 'Glueless' ),
				'short'   => 'Glueless deep waves with a pre-cut HD lace — ready to wear straight out of the box.',
				'desc'    => "Wear-and-go glueless construction.\nPre-cut HD lace, pre-plucked hairline.\nLustrous deep wave pattern.\nNo glue, no tape, no appointment needed.",
			),
			array(
				'title'   => 'The Crown Jewel',
				'slug'    => 'the-crown-jewel',
				'price'   => '620000',
				'image'   => 'product-crown-jewel.jpg',
				'featured'=> true,
				'cats'    => array( 'Straight', 'Frontals' ),
				'short'   => 'Our longest, most opulent frontal — 30 inches of double-drawn luxury for queens who want all the drama.',
				'desc'    => "30-inch double-drawn frontal.\n250% density, our fullest unit.\nHD transparent lace, bleached knots.\nThe crowning jewel of the collection.",
			),
			array(
				'title'   => 'The Bridal Crown',
				'slug'    => 'the-bridal-crown',
				'price'   => '475000',
				'image'   => 'product-bridal.jpg',
				'featured'=> false,
				'cats'    => array( 'Bridal' ),
				'short'   => 'Crafted for your aisle moment — a custom-ready bridal unit with an undetectable hairline and bridal styling.',
				'desc'    => "Bespoke bridal specialist unit.\nHD frontal with baby hairs.\nCustom-ready length and density.\nStyled to your gown and veil.",
			),
		);
	}

	/**
	 * Seed everything. Safe to repeat.
	 *
	 * @return array Report with counts.
	 */
	public function seed() {
		if ( ! class_exists( 'WooCommerce' ) ) {
			return array( 'products' => 0, 'skipped' => 0, 'woocommerce' => false );
		}

		$cat_ids = $this->ensure_categories();

		$created = 0;
		$skipped = 0;
		foreach ( $this->products() as $p ) {
			$existing = get_page_by_path( $p['slug'], OBJECT, 'product' );
			if ( $existing ) {
				$skipped++;
				continue;
			}

			$product = new WC_Product_Simple();
			$product->set_name( $p['title'] );
			$product->set_slug( $p['slug'] );
			$product->set_status( 'publish' );
			$product->set_catalog_visibility( 'visible' );
			$product->set_price( $p['price'] );
			$product->set_regular_price( $p['price'] );
			$product->set_manage_stock( false );
			$product->set_stock_status( 'instock' );
			$product->set_short_description( $p['short'] );
			$product->set_description( wp_kses_post( nl2br( $p['desc'] ) ) );
			$product->set_featured( ! empty( $p['featured'] ) );

			// Categories (map names to the term ids we created).
			$term_ids = array();
			foreach ( $p['cats'] as $cat ) {
				if ( isset( $cat_ids[ $cat ] ) ) {
					$term_ids[] = $cat_ids[ $cat ];
				}
			}
			if ( $term_ids ) {
				$product->set_category_ids( array_unique( $term_ids ) );
			}

			$product_id = $product->save();

			// Image.
			$attachment_id = $this->attach_theme_image( $p['image'], $p['title'] );
			if ( $attachment_id ) {
				set_post_thumbnail( $product_id, $attachment_id );
			}

			$created++;
		}

		update_option( self::OPTION, array( 'time' => current_time( 'mysql' ), 'products' => $created ) );

		// Make sure the Shop page exists and is assigned.
		$this->ensure_shop_page();

		return array( 'products' => $created, 'skipped' => $skipped, 'woocommerce' => true );
	}

	/**
	 * Create product categories and return name => term_id map.
	 *
	 * @return array
	 */
	private function ensure_categories() {
		$map = get_option( self::CATS_OPTION, array() );
		$names = array( 'Straight', 'Body Wave', 'Deep Wave', 'Curly', 'Frontals', 'Closures', 'Glueless', 'Bobs', 'Bridal' );
		foreach ( $names as $name ) {
			if ( isset( $map[ $name ] ) && get_term( $map[ $name ], 'product_cat' ) ) {
				continue;
			}
			$term = term_exists( $name, 'product_cat' );
			if ( ! $term ) {
				$term = wp_insert_term( $name, 'product_cat' );
			}
			if ( ! is_wp_error( $term ) ) {
				$map[ $name ] = (int) $term['term_id'];
			}
		}
		update_option( self::CATS_OPTION, $map );
		return $map;
	}

	/**
	 * Ensure a "Shop" page exists and is assigned as the WooCommerce shop page.
	 */
	private function ensure_shop_page() {
		$shop_page_id = get_option( 'woocommerce_shop_page_id' );
		if ( $shop_page_id && get_post( $shop_page_id ) ) {
			return;
		}
		$shop = get_page_by_path( 'shop' );
		if ( ! $shop ) {
			$shop_id = wp_insert_post(
				array(
					'post_title'  => 'Shop',
					'post_name'   => 'shop',
					'post_type'   => 'page',
					'post_status' => 'publish',
				)
			);
		} else {
			$shop_id = $shop->ID;
		}
		if ( $shop_id && ! is_wp_error( $shop_id ) ) {
			update_option( 'woocommerce_shop_page_id', $shop_id );
		}
	}

	/**
	 * Copy a product image shipped with the THEME into the media library and
	 * return its attachment id.
	 *
	 * @param string $filename e.g. product-sovereign.jpg (in theme assets/images/products).
	 * @param string $title    Product title (alt text).
	 * @return int|false
	 */
	private function attach_theme_image( $filename, $title ) {
		if ( ! function_exists( 'media_handle_sideload' ) ) {
			require_once ABSPATH . 'wp-admin/includes/file.php';
			require_once ABSPATH . 'wp-admin/includes/media.php';
			require_once ABSPATH . 'wp-admin/includes/image.php';
		}

		// Locate in parent/child theme.
		$rel  = 'assets/images/products/' . $filename;
		$path = function_exists( 'get_theme_file_path' ) ? get_theme_file_path( $rel ) : get_template_directory() . '/' . $rel;
		if ( ! file_exists( $path ) ) {
			// Plugin-side fallback.
			$path = CBZ_COMPANION_DIR . 'assets/images/products/' . $filename;
			if ( ! file_exists( $path ) ) {
				return false;
			}
		}

		// Reuse an existing attachment with the same file name.
		$existing = get_posts(
			array(
				'post_type'      => 'attachment',
				'posts_per_page' => 1,
				'name'           => pathinfo( $filename, PATHINFO_FILENAME ),
				'post_status'    => 'inherit',
			)
		);
		if ( $existing ) {
			return $existing[0]->ID;
		}

		$updir   = wp_upload_dir();
		$dest    = trailingslashit( $updir['path'] ) . $filename;
		if ( ! file_exists( $dest ) ) {
			$copied = copy( $path, $dest );
			if ( ! $copied ) {
				return false;
			}
		}

		$file_type = wp_check_filetype( $filename, null );
		$attach_id = wp_insert_attachment(
			array(
				'guid'           => trailingslashit( $updir['url'] ) . $filename,
				'post_mime_type' => $file_type['type'],
				'post_title'     => $title,
				'post_content'   => '',
				'post_status'    => 'inherit',
			),
			$dest
		);
		if ( is_wp_error( $attach_id ) || ! $attach_id ) {
			return false;
		}

		$meta = wp_generate_attachment_metadata( $attach_id, $dest );
		wp_update_attachment_metadata( $attach_id, $meta );
		update_post_meta( $attach_id, '_wp_attachment_image_alt', $title );

		return $attach_id;
	}

	/**
	 * Handle the manual admin "Seed demo products" action.
	 */
	public function handle_seed() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Not permitted.', 'crowned-by-zohbug-companion' ) );
		}
		check_admin_referer( self::NONCE );

		$report = $this->seed();

		$redirect = add_query_arg(
			array(
				'page'        => CBZ_Companion_Kit_Importer::SLUG,
				'cbz_kit'     => $report['woocommerce'] ? 'seeded' : 'no-woocommerce',
				'cbz_created' => $report['products'],
				'cbz_skipped' => $report['skipped'],
			),
			admin_url( 'admin.php' )
		);
		wp_safe_redirect( $redirect );
		exit;
	}
}
