<?php
/**
 * Elementor template-kit importer.
 *
 * Builds fully-editable Elementor pages from the Crowned widget library in one
 * click, so designers start from a pixel-complete homepage (and content pages)
 * they can then drag, reorder and restyle. A JSON kit is also exported to
 * /template-kit for Elementor Pro's native importer.
 *
 * @package Crowned_By_Zohbug_Companion
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Programmatically creates Elementor pages from the CBZ widgets.
 */
class CBZ_Companion_Kit_Importer {

	const SLUG      = 'cbz-kit';
	const OPTION    = 'cbz_kit_imported_version';
	const NONCE     = 'cbz_import_kit';

	/**
	 * Register admin hooks.
	 */
	public function __construct() {
		add_action( 'admin_menu', array( $this, 'menu' ), 20 );
		add_action( 'admin_post_cbz_import_kit', array( $this, 'handle' ) );
		add_action( 'admin_post_cbz_export_kit', array( $this, 'export' ) );
	}

	/**
	 * Submenu page.
	 */
	public function menu() {
		add_submenu_page(
			'crowned-by-zohbug',
			__( 'Template Kit', 'crowned-by-zohbug-companion' ),
			__( 'Template Kit', 'crowned-by-zohbug-companion' ),
			'manage_options',
			self::SLUG,
			array( $this, 'render' )
		);
	}

	/* ── Page definitions (each is an ordered list of widgets) ─────────────── */

	/**
	 * The full homepage — every section as an editable CBZ widget.
	 */
	private function home_widgets() {
		$hero_img   = $this->img( 'assets/images/editorial/hero.jpg' );
		$brand_img  = $this->img( 'assets/images/editorial/brand-story.jpg' );
		$custom_img = $this->img( 'assets/images/editorial/custom-wig.jpg' );
		$care_img   = $this->img( 'assets/images/editorial/wig-care.jpg' );
		$cta_img    = $this->img( 'assets/images/editorial/final-cta.jpg' );

		return array(
			$this->widget(
				'cbz-hero',
				array(
					'background'        => array( 'url' => $hero_img ),
					'eyebrow'           => __( 'Hand-finished in Lagos · Worn worldwide', 'crowned-by-zohbug-companion' ),
					'title'             => __( 'Every Queen<br>Deserves a <em>Crown</em>', 'crowned-by-zohbug-companion' ),
					'lede'              => __( 'Premium virgin human hair wigs — HD lace frontals, closures and glueless units crafted to melt invisibly and last for years.', 'crowned-by-zohbug-companion' ),
					'primary_label'     => __( 'Shop the Collection', 'crowned-by-zohbug-companion' ),
					'primary_link'      => array( 'url' => '/shop/' ),
					'primary_style'     => 'btn--gold',
					'secondary_label'   => __( 'Design a Custom Crown', 'crowned-by-zohbug-companion' ),
					'secondary_link'    => array( 'url' => '/custom-orders/' ),
					'secondary_style'   => 'btn--light',
					'badges'            => array(
						array( 'text' => __( '100% virgin hair', 'crowned-by-zohbug-companion' ) ),
						array( 'text' => __( 'HD invisible lace', 'crowned-by-zohbug-companion' ) ),
						array( 'text' => __( '24-hour dispatch', 'crowned-by-zohbug-companion' ) ),
					),
				)
			),
			$this->widget(
				'cbz-values',
				array(
					'eyebrow' => __( 'The Crown Standard', 'crowned-by-zohbug-companion' ),
					'items'   => array(
						array(
							'icon'  => 'shield',
							'title' => __( 'Authentic Virgin Hair', 'crowned-by-zohbug-companion' ),
							'text'  => __( 'Double-drawn, cuticle-aligned human hair with zero synthetic blends — full from root to tip.', 'crowned-by-zohbug-companion' ),
						),
						array(
							'icon'  => 'gem',
							'title' => __( 'Invisible HD Lace', 'crowned-by-zohbug-companion' ),
							'text'  => __( 'Pre-plucked hairlines with bleached knots that melt into every skin tone — undetectable, always.', 'crowned-by-zohbug-companion' ),
						),
						array(
							'icon'  => 'truck',
							'title' => __( 'Fast, Insured Delivery', 'crowned-by-zohbug-companion' ),
							'text'  => __( 'Same/next-day dispatch in Lagos, 2–5 days nationwide and DHL worldwide, fully trackable.', 'crowned-by-zohbug-companion' ),
						),
					),
				)
			),
			$this->widget(
				'cbz-heading',
				array(
					'eyebrow' => __( 'The Royal Collection', 'crowned-by-zohbug-companion' ),
					'title'   => __( 'Crowned Favourites', 'crowned-by-zohbug-companion' ),
					'lede'    => __( 'Our most-loved units — each one hand-finished, quality-checked and ready to reign.', 'crowned-by-zohbug-companion' ),
					'align'   => 'center',
				)
			),
			$this->widget(
				'cbz-product-grid',
				array(
					'eyebrow' => '',
					'title'   => '',
					'source'  => 'featured',
					'count'   => 4,
				)
			),
			$this->widget(
				'cbz-split',
				array(
					'image'           => array( 'url' => $brand_img ),
					'reverse'         => '',
					'tone'            => 'burgundy',
					'eyebrow'         => __( 'Our Story', 'crowned-by-zohbug-companion' ),
					'title'           => __( 'Born in Lagos.<br>Made for <em>Queens</em> everywhere.', 'crowned-by-zohbug-companion' ),
					'body'            => '<p>' . __( 'Crowned by Zohbug began with one belief: every woman deserves to feel regal without compromise. Every unit is hand-knotted by skilled artisans and quality-checked strand by strand.', 'crowned-by-zohbug-companion' ) . '</p>',
					'bullets'         => array(),
					'primary_label'   => __( 'Meet the Atelier', 'crowned-by-zohbug-companion' ),
					'primary_link'    => array( 'url' => '/about/' ),
					'primary_style'   => 'btn--gold',
					'secondary_label' => __( 'Explore the Lookbook', 'crowned-by-zohbug-companion' ),
					'secondary_link'  => array( 'url' => '/lookbook/' ),
					'secondary_style' => 'btn--light',
				)
			),
			$this->widget(
				'cbz-split',
				array(
					'image'         => array( 'url' => $custom_img ),
					'reverse'       => 'yes',
					'tone'          => 'cream',
					'eyebrow'       => __( 'Bespoke Atelier', 'crowned-by-zohbug-companion' ),
					'title'         => __( 'Craft a Crown That\'s <em>Uniquely Yours</em>', 'crowned-by-zohbug-companion' ),
					'body'          => '<p>' . __( 'Choose texture, length, density, lace and colour — add plucked hairlines, bleached knots or a custom shade. We quote within 24 hours and deliver in 7–14 days.', 'crowned-by-zohbug-companion' ) . '</p>',
					'bullets'       => array(
						array( 'item' => __( 'HD frontal, closure or glueless construction', 'crowned-by-zohbug-companion' ) ),
						array( 'item' => __( 'Lengths 14″ to 30″, densities up to 250%', 'crowned-by-zohbug-companion' ) ),
						array( 'item' => __( 'Bridal, birthday and stage specialists', 'crowned-by-zohbug-companion' ) ),
					),
					'primary_label' => __( 'Start Your Custom Order', 'crowned-by-zohbug-companion' ),
					'primary_link'  => array( 'url' => '/custom-orders/' ),
					'primary_style' => 'btn--primary',
				)
			),
			$this->widget(
				'cbz-lookbook',
				array(
					'eyebrow' => __( 'The Lookbook', 'crowned-by-zohbug-companion' ),
					'title'   => __( 'Crowns in the Wild', 'crowned-by-zohbug-companion' ),
					'lede'    => __( 'Every look is shoppable — tap a tile to meet the crown behind it.', 'crowned-by-zohbug-companion' ),
					'tiles'   => $this->default_tiles(),
				)
			),
			$this->widget(
				'cbz-reviews',
				array(
					'eyebrow'       => __( 'Queen Testimonials', 'crowned-by-zohbug-companion' ),
					'title'         => __( 'Crowned &amp; Adored', 'crowned-by-zohbug-companion' ),
					'reviews'       => $this->default_reviews(),
					'primary_label' => __( 'Read all reviews', 'crowned-by-zohbug-companion' ),
					'primary_link'  => array( 'url' => '/reviews/' ),
				)
			),
			$this->widget(
				'cbz-split',
				array(
					'image'         => array( 'url' => $care_img ),
					'reverse'       => '',
					'tone'          => '',
					'eyebrow'       => __( 'Care & Revamps', 'crowned-by-zohbug-companion' ),
					'title'         => __( 'Your Crown,<br>Cared For <em>For Life</em>', 'crowned-by-zohbug-companion' ),
					'body'          => '<p>' . __( 'Wash every 7–10 wears with sulphate-free shampoo, sleep in satin and book a professional revamp when she needs spa time.', 'crowned-by-zohbug-companion' ) . '</p>',
					'primary_label' => __( 'Wig Care Guide', 'crowned-by-zohbug-companion' ),
					'primary_link'  => array( 'url' => '/wig-care/' ),
					'primary_style' => 'btn--gold',
					'secondary_label' => __( 'FAQs', 'crowned-by-zohbug-companion' ),
					'secondary_link'  => array( 'url' => '/faqs/' ),
					'secondary_style' => 'btn--dark',
				)
			),
			$this->widget(
				'cbz-cta',
				array(
					'background'      => array( 'url' => $cta_img ),
					'eyebrow'         => __( 'Ready to reign?', 'crowned-by-zohbug-companion' ),
					'title'           => __( 'Your Crown is Waiting', 'crowned-by-zohbug-companion' ),
					'lede'            => __( 'Free Lagos delivery on orders over ₦300,000 · Worldwide DHL shipping available.', 'crowned-by-zohbug-companion' ),
					'primary_label'   => __( 'Shop Now', 'crowned-by-zohbug-companion' ),
					'primary_link'    => array( 'url' => '/shop/' ),
					'primary_style'   => 'btn--gold',
					'secondary_label' => __( 'Talk to a Stylist', 'crowned-by-zohbug-companion' ),
					'secondary_link'  => array( 'url' => '/contact/' ),
					'secondary_style' => 'btn--light',
				)
			),
			$this->widget(
				'cbz-newsletter',
				array(
					'title'        => __( 'Join the Crown Club', 'crowned-by-zohbug-companion' ),
					'lede'         => __( 'Be first to see new drops and private sales — enjoy 10% off with code CROWN10.', 'crowned-by-zohbug-companion' ),
					'button_label' => __( 'Subscribe', 'crowned-by-zohbug-companion' ),
					'placeholder'  => __( 'Your email address', 'crowned-by-zohbug-companion' ),
				)
			),
		);
	}

	/**
	 * Content page definitions: slug => [title, [widgets]].
	 */
	private function pages() {
		$asset = function ( $rel ) {
			return $this->img( ltrim( $rel, '/' ) );
		};

		return array(
			'home' => array(
				__( 'Home', 'crowned-by-zohbug-companion' ),
				$this->home_widgets(),
			),
			'about' => array(
				__( 'About', 'crowned-by-zohbug-companion' ),
				array(
					$this->widget(
						'cbz-split',
						array(
							'image'   => array( 'url' => $asset( 'images/editorial/brand-story.jpg' ) ),
							'tone'    => '',
							'eyebrow' => __( 'Our Story', 'crowned-by-zohbug-companion' ),
							'title'   => __( 'More Than a Wig —<br>a <em>Crowning</em> Moment', 'crowned-by-zohbug-companion' ),
							'body'    => '<p>' . __( 'Every unit is hand-knotted by skilled artisans in our Lagos atelier using 100% unprocessed virgin human hair, quality-checked strand by strand.', 'crowned-by-zohbug-companion' ) . '</p>',
						)
					),
					$this->widget(
						'cbz-values',
						array(
							'eyebrow' => __( 'What We Stand For', 'crowned-by-zohbug-companion' ),
						)
					),
				),
			),
			'custom-orders' => array(
				__( 'Custom Orders', 'crowned-by-zohbug-companion' ),
				array(
					$this->widget(
						'cbz-heading',
						array(
							'eyebrow' => __( 'Bespoke Atelier', 'crowned-by-zohbug-companion' ),
							'title'   => __( 'Design Your <em>Custom Crown</em>', 'crowned-by-zohbug-companion' ),
							'lede'    => __( 'Every bespoke piece is made to your brief and quoted within 24 hours.', 'crowned-by-zohbug-companion' ),
						)
					),
					$this->shortcode_widget( 'cbz_custom_order_form' ),
				),
			),
			'contact' => array(
				__( 'Contact', 'crowned-by-zohbug-companion' ),
				array(
					$this->widget( 'cbz-contact', array() ),
				),
			),
			'lookbook' => array(
				__( 'Lookbook', 'crowned-by-zohbug-companion' ),
				array(
					$this->widget(
						'cbz-lookbook',
						array(
							'eyebrow' => __( 'The Lookbook', 'crowned-by-zohbug-companion' ),
							'title'   => __( 'Crowns in the Wild', 'crowned-by-zohbug-companion' ),
							'tiles'   => $this->default_tiles(),
						)
					),
				),
			),
			'reviews' => array(
				__( 'Reviews', 'crowned-by-zohbug-companion' ),
				array(
					$this->widget(
						'cbz-reviews',
						array(
							'eyebrow' => __( 'Queen Testimonials', 'crowned-by-zohbug-companion' ),
							'title'   => __( 'Crowned &amp; Adored', 'crowned-by-zohbug-companion' ),
							'reviews' => $this->default_reviews(),
						)
					),
				),
			),
			'faqs' => array(
				__( 'FAQs', 'crowned-by-zohbug-companion' ),
				array(
					$this->widget(
						'cbz-faq',
						array(
							'eyebrow' => __( 'Help Centre', 'crowned-by-zohbug-companion' ),
							'title'   => __( 'Frequently Asked <em>Questions</em>', 'crowned-by-zohbug-companion' ),
							'items'   => array(
								array( 'question' => __( 'How long does delivery take?', 'crowned-by-zohbug-companion' ), 'answer' => __( 'Lagos: same/next business day. Nationwide: 2–5 days. International DHL: 5–10 days, fully tracked.', 'crowned-by-zohbug-companion' ), 'open' => 'yes' ),
								array( 'question' => __( 'What is your return policy?', 'crowned-by-zohbug-companion' ), 'answer' => __( 'Unworn units may be returned within 3 days with lace uncut. Custom orders are final sale.', 'crowned-by-zohbug-companion' ) ),
								array( 'question' => __( 'Are glueless wigs secure?', 'crowned-by-zohbug-companion' ), 'answer' => __( 'Yes — adjustable straps, elastic band and combs give a snug, adhesive-free fit.', 'crowned-by-zohbug-companion' ) ),
							),
						)
					),
				),
			),
		);
	}

	/* ── Element model helpers ─────────────────────────────────────────────── */

	/**
	 * Build a CBZ widget element.
	 *
	 * @param string $type Widget type.
	 * @param array  $settings Settings.
	 * @return array
	 */
	private function widget( $type, $settings ) {
		return array(
			'id'         => $this->id(),
			'elType'     => 'widget',
			'widgetType' => $type,
			'settings'   => $settings,
			'elements'   => array(),
		);
	}

	/**
	 * Build an Elementor shortcode widget (used for the order form).
	 *
	 * @param string $shortcode Shortcode text.
	 * @return array
	 */
	private function shortcode_widget( $shortcode ) {
		return $this->widget(
			'shortcode',
			array( 'shortcode' => '[' . $shortcode . ']' )
		);
	}

	/**
	 * Random Elementor-style 7-char id.
	 */
	private function id() {
		return substr( md5( uniqid( wp_rand(), true ) ), 0, 7 );
	}

	/**
	 * Resolve a bundled image URL from the active Crowned theme.
	 *
	 * @param string $rel Path relative to the theme (e.g. assets/images/...).
	 * @return array MEDIA-control value with id 0 (external/URL image).
	 */
	private function media( $rel ) {
		return array( 'url' => $this->img( $rel ) );
	}

	/**
	 * URL of a theme-bundled image, falling back to plugin assets.
	 *
	 * @param string $rel Relative path.
	 * @return string
	 */
	private function img( $rel ) {
		$rel = ltrim( $rel, '/' );
		if ( function_exists( 'get_theme_file_uri' ) ) {
			// Child/parent theme lookup; safe even if the file is missing (URI is built).
			return get_theme_file_uri( $rel );
		}
		return CBZ_COMPANION_URI . 'assets/' . $rel;
	}

	/**
	 * Wrap widget elements in a full-width section + column (Elementor model).
	 *
	 * @param array $widgets Widget elements.
	 * @return array
	 */
	private function document( $widgets ) {
		return array(
			array(
				'id'       => $this->id(),
				'elType'   => 'section',
				'settings' => array(
					'layout'        => 'full_width',
					'gap'           => 'no',
					'padding'       => array( 'unit' => 'px', 'top' => '0', 'right' => '0', 'bottom' => '0', 'left' => '0' ),
					'structure'     => '10',
				),
				'elements' => array(
					array(
						'id'       => $this->id(),
						'elType'   => 'column',
						'settings' => array( '_column_size' => 100, '_inline_size' => null ),
						'elements' => $widgets,
					),
				),
			),
		);
	}

	/* ── Import ────────────────────────────────────────────────────────────── */

	/**
	 * Handle the import POST.
	 */
	public function handle() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Not permitted.', 'crowned-by-zohbug-companion' ) );
		}
		check_admin_referer( self::NONCE );

		if ( ! did_action( 'elementor/loaded' ) ) {
			wp_safe_redirect( add_query_arg( array( 'page' => self::SLUG, 'cbz_kit' => 'no-elementor' ), admin_url( 'admin.php' ) ) );
			exit;
		}

		$created = array();
		foreach ( $this->pages() as $slug => $data ) {
			list( $title, $widgets ) = $data;

			// Reuse an existing page with this slug.
			$existing = get_page_by_path( $slug );
			$post_id  = $existing ? $existing->ID : wp_insert_post(
				array(
					'post_title'  => $title,
					'post_name'   => $slug,
					'post_type'   => 'page',
					'post_status' => 'publish',
				)
			);

			if ( $post_id && ! is_wp_error( $post_id ) ) {
				$this->apply_elementor_data( $post_id, $this->document( $widgets ) );
				$created[ $slug ] = $post_id;
			}
		}

		// Front page = Home.
		if ( isset( $created['home'] ) ) {
			update_option( 'show_on_front', 'page' );
			update_option( 'page_on_front', $created['home'] );
		}

		// Seed the demo WooCommerce catalog (products + categories + Shop
		// page) so product grids are populated straight after import.
		if ( class_exists( 'CBZ_Companion_Demo' ) ) {
			( new CBZ_Companion_Demo() )->seed();
		}

		update_option( self::OPTION, CBZ_COMPANION_VERSION );

		// Flush Elementor CSS so the new pages render.
		if ( class_exists( '\Elementor\Plugin' ) ) {
			\Elementor\Plugin::$instance->files_manager->clear_cache();
		}

		wp_safe_redirect( add_query_arg( array( 'page' => self::SLUG, 'cbz_kit' => 'imported' ), admin_url( 'admin.php' ) ) );
		exit;
	}

	/**
	 * Attach Elementor data to a post.
	 *
	 * @param int   $post_id Post ID.
	 * @param array $elements Document elements.
	 */
	private function apply_elementor_data( $post_id, $elements ) {
		// Elementor expects slashed JSON in meta.
		update_post_meta( $post_id, '_elementor_edit_mode', 'builder' );
		update_post_meta( $post_id, '_elementor_template_type', 'wp-page' );
		update_post_meta( $post_id, '_elementor_version', defined( 'ELEMENTOR_VERSION' ) ? ELEMENTOR_VERSION : '3.0' );
		update_post_meta( $post_id, '_elementor_data', wp_slash( wp_json_encode( $elements ) ) );
	}

	/* ── JSON kit export ───────────────────────────────────────────────────── */

	/**
	 * Export a JSON template-kit archive reference (Elementor Pro format).
	 * Writes a manifest for Elementor's "Import a Kit" flow.
	 */
	public function export() {
		if ( ! current_user_can( 'manage_options' ) ) {
			wp_die( esc_html__( 'Not permitted.', 'crowned-by-zohbug-companion' ) );
		}
		check_admin_referer( self::NONCE );

		$manifest = array(
			'version'     => '1.0',
			'title'       => 'Crowned by Zohbug',
			'description' => 'Luxury human-hair wig storefront kit built from the Crowned widget library.',
			'created'     => current_time( 'mysql' ),
			'pages'       => array(),
		);
		foreach ( $this->pages() as $slug => $data ) {
			list( $title, $widgets ) = $data;
			$manifest['pages'][] = array(
				'slug'  => $slug,
				'title' => $title,
				'data'  => $this->document( $widgets ),
			);
		}

		$dir = CBZ_COMPANION_DIR . 'template-kit/';
		if ( ! file_exists( $dir ) ) {
			wp_mkdir_p( $dir );
		}
		file_put_contents( $dir . 'cbz-kit.json', wp_json_encode( $manifest, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE ) );

		wp_safe_redirect( add_query_arg( array( 'page' => self::SLUG, 'cbz_kit' => 'exported' ), admin_url( 'admin.php' ) ) );
		exit;
	}

	/* ── Admin screen ──────────────────────────────────────────────────────── */

	/**
	 * Render the importer admin page.
	 */
	public function render() {
		$status = isset( $_GET['cbz_kit'] ) ? sanitize_key( wp_unslash( $_GET['cbz_kit'] ) ) : '';
		$has_el = did_action( 'elementor/loaded' );
		$has_wc = class_exists( 'WooCommerce' );
		?>
		<div class="wrap">
			<h1><?php esc_html_e( 'Crowned by Zohbug — Template Kit', 'crowned-by-zohbug-companion' ); ?></h1>

			<?php if ( 'imported' === $status ) : ?>
				<div class="notice notice-success is-dismissible"><p><?php esc_html_e( 'Template kit imported! Your Home page is now live and every section is fully editable in Elementor.', 'crowned-by-zohbug-companion' ); ?> <a href="<?php echo esc_url( home_url( '/' ) ); ?>" target="_blank"><?php esc_html_e( 'View site', 'crowned-by-zohbug-companion' ); ?> →</a></p></div>
			<?php elseif ( 'exported' === $status ) : ?>
				<div class="notice notice-success is-dismissible"><p><?php esc_html_e( 'JSON kit written to plugin/template-kit/cbz-kit.json.', 'crowned-by-zohbug-companion' ); ?></p></div>
			<?php elseif ( 'no-elementor' === $status ) : ?>
				<div class="notice notice-error is-dismissible"><p><?php esc_html_e( 'Elementor must be installed and active to import the kit.', 'crowned-by-zohbug-companion' ); ?></p></div>
			<?php elseif ( 'seeded' === $status ) : ?>
				<div class="notice notice-success is-dismissible"><p>
					<?php
					printf(
						/* translators: 1: created count, 2: skipped count */
						esc_html__( 'Demo catalog ready: %1$s product(s) created, %2$s already present.', 'crowned-by-zohbug-companion' ),
						isset( $_GET['cbz_created'] ) ? (int) $_GET['cbz_created'] : 0,
						isset( $_GET['cbz_skipped'] ) ? (int) $_GET['cbz_skipped'] : 0
					);
					?>
					<a href="<?php echo esc_url( $has_wc ? admin_url( 'edit.php?post_type=product' ) : home_url( '/' ) ); ?>"><?php esc_html_e( 'View products', 'crowned-by-zohbug-companion' ); ?> →</a>
				</p></div>
			<?php elseif ( 'no-woocommerce' === $status ) : ?>
				<div class="notice notice-error is-dismissible"><p><?php esc_html_e( 'Install and activate WooCommerce to seed the demo catalog.', 'crowned-by-zohbug-companion' ); ?></p></div>
			<?php endif; ?>

			<p style="max-width:680px;font-size:15px;">
				<?php esc_html_e( 'Import a complete, pixel-ready storefront built entirely from the Crowned widget library — hero, values, product grid, brand story, custom orders, lookbook, reviews, care, final CTA and newsletter. Every block is a normal Elementor widget you can drag, edit and restyle.', 'crowned-by-zohbug-companion' ); ?>
			</p>

			<div class="card" style="max-width:680px;margin-top:1rem;">
				<h2><?php esc_html_e( 'One-click import', 'crowned-by-zohbug-companion' ); ?></h2>
				<p><?php esc_html_e( 'Creates (or updates) the Home, About, Custom Orders, Contact, Lookbook, Reviews and FAQs pages and sets Home as your front page. Existing content is not deleted.', 'crowned-by-zohbug-companion' ); ?></p>
				<?php if ( $has_el ) : ?>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
						<input type="hidden" name="action" value="cbz_import_kit">
						<?php wp_nonce_field( self::NONCE ); ?>
						<p><button class="button button-primary button-hero" type="submit"><?php esc_html_e( 'Import Crowned Template Kit', 'crowned-by-zohbug-companion' ); ?></button></p>
					</form>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" style="margin-top:.5rem;">
						<input type="hidden" name="action" value="cbz_export_kit">
						<?php wp_nonce_field( self::NONCE ); ?>
						<button class="button" type="submit"><?php esc_html_e( 'Export kit as JSON (Elementor Pro)', 'crowned-by-zohbug-companion' ); ?></button>
					</form>
				<?php else : ?>
					<div class="notice notice-warning inline"><p><?php esc_html_e( 'Install and activate Elementor to enable the importer.', 'crowned-by-zohbug-companion' ); ?></p></div>
				<?php endif; ?>
			</div>

			<div class="card" style="max-width:680px;margin-top:1rem;">
				<h2><?php esc_html_e( 'Demo catalog (sample products)', 'crowned-by-zohbug-companion' ); ?></h2>
				<p><?php esc_html_e( 'Creates 10 sample WooCommerce products (The Sovereign, The Monarch, Queen Aurelia, etc.) with prices in Naira, categories, featured flags and the bundled product imagery — so the shop and the homepage product grid are populated. Safe to run more than once.', 'crowned-by-zohbug-companion' ); ?></p>
				<?php if ( $has_wc ) : ?>
					<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
						<input type="hidden" name="action" value="cbz_seed_demo">
						<?php wp_nonce_field( CBZ_Companion_Demo::NONCE ); ?>
						<p><button class="button button-primary" type="submit"><?php esc_html_e( 'Install demo products', 'crowned-by-zohbug-companion' ); ?></button></p>
					</form>
				<?php else : ?>
					<div class="notice notice-warning inline"><p><?php esc_html_e( 'Install and activate WooCommerce to add demo products.', 'crowned-by-zohbug-companion' ); ?></p></div>
				<?php endif; ?>
			</div>

			<h2 style="margin-top:2rem;"><?php esc_html_e( 'Widgets included', 'crowned-by-zohbug-companion' ); ?></h2>
			<p><code>cbz-hero</code> · <code>cbz-heading</code> · <code>cbz-values</code> · <code>cbz-product-grid</code> · <code>cbz-split</code> · <code>cbz-lookbook</code> · <code>cbz-reviews</code> · <code>cbz-faq</code> · <code>cbz-cta</code> · <code>cbz-newsletter</code> · <code>cbz-social</code> · <code>cbz-contact</code> · <code>cbz-announcement</code> · <code>cbz-chat</code></p>
		</div>
		<?php
	}

	/* ── Default repeaters (shared) ────────────────────────────────────────── */

	/**
	 * Lookbook tiles referencing bundled imagery.
	 */
	private function default_tiles() {
		$map = array(
			array( 'look-straight.jpg', 'Straight', 'Sleek Authority', '' ),
			array( 'look-bodywave.jpg', 'Body Wave', 'Golden Hour Waves', 'yes' ),
			array( 'look-curly.jpg', 'Curly', 'Crown in Full Bloom', '' ),
			array( 'look-deepwave.jpg', 'Deep Wave', 'Rippled Riches', 'yes' ),
			array( 'look-bridal.jpg', 'Bridal', 'The Aisle Crown', '' ),
			array( 'look-glueless.jpg', 'Glueless', 'Sixty-Second Glam', '' ),
		);
		$out = array();
		foreach ( $map as $m ) {
			$out[] = array(
				'image'   => $this->media( 'assets/images/lookbook/' . $m[0] ),
				'tag'     => $m[1],
				'caption' => $m[2],
				'tall'    => $m[3],
				'link'    => array( 'url' => '/shop/' ),
			);
		}
		return $out;
	}

	/**
	 * Default testimonials.
	 */
	private function default_reviews() {
		return array(
			array(
				'name' => 'Amara O.', 'location' => 'Lagos', 'date' => 'August 2026', 'rating' => 5, 'verified' => 'yes',
				'text' => __( 'The lace melted instantly and the hair is genuinely full from root to tip. Ordered Monday, wore her to a wedding that weekend.', 'crowned-by-zohbug-companion' ),
			),
			array(
				'name' => 'Chiamaka N.', 'location' => 'Abuja', 'date' => 'July 2026', 'rating' => 5, 'verified' => 'yes',
				'text' => __( 'My Sovereign body wave is the best wig I have ever owned — three months in and zero shedding. Worth every naira.', 'crowned-by-zohbug-companion' ),
			),
			array(
				'name' => 'Sarah M.', 'location' => 'Toronto', 'date' => 'June 2026', 'rating' => 5, 'verified' => 'yes',
				'text' => __( 'International DHL delivery was fast and tracked, and the custom colour matched my reference photos perfectly.', 'crowned-by-zohbug-companion' ),
			),
		);
	}
}
