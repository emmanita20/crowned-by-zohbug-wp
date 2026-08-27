<?php
/**
 * Footer template.
 *
 * @package Crowned_by_Zohbug
 */
?>

<footer class="site-footer">
	<div class="container footer-top">
		<div class="footer-brand">
			<a class="logo-lockup" href="<?php echo esc_url( home_url( '/' ) ); ?>">
				<span class="logo-badge">
					<img src="<?php echo esc_url( cbz_asset( 'assets/logo/logo-primary.jpg' ) ); ?>" alt="" width="46" height="46">
				</span>
				<span class="logo-word"><?php esc_html_e( 'Crowned ', 'crowned-by-zohbug-wp' ); ?><i><?php esc_html_e( 'by', 'crowned-by-zohbug-wp' ); ?></i> <?php esc_html_e( ' Zohbug', 'crowned-by-zohbug-wp' ); ?></span>
			</a>
			<p class="footer-brand__tag"><?php esc_html_e( 'Every Queen Deserves a Crown.', 'crowned-by-zohbug-wp' ); ?></p>
			<p><?php esc_html_e( 'Premium ready-to-wear human hair wigs, hand-finished in Lagos and delivered to queens worldwide.', 'crowned-by-zohbug-wp' ); ?></p>
			<div class="footer-social">
				<?php
				$socials = array(
					'instagram' => array( 'https://www.instagram.com/crownedbyzobug', 'Instagram' ),
					'tiktok'    => array( 'https://www.tiktok.com/@crownedbyzobug', 'TikTok' ),
					'facebook'  => array( 'https://www.facebook.com/crownedbyzohbug', 'Facebook' ),
				);
				foreach ( $socials as $icon => $data ) :
					list( $url, $label ) = $data;
					?>
					<a href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php echo esc_attr( $label ); ?>">
						<?php echo cbz_icon( $icon, 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					</a>
				<?php endforeach; ?>
				<a href="<?php echo esc_url( get_option( 'cbz_whatsapp', 'https://wa.me/2348105550142' ) ); ?>" target="_blank" rel="noopener noreferrer" aria-label="<?php esc_attr_e( 'WhatsApp', 'crowned-by-zohbug-wp' ); ?>">
					<?php echo cbz_icon( 'chat', 18 ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</a>
			</div>
		</div>

		<?php if ( has_nav_menu( 'footer' ) ) : ?>
			<nav class="footer-col" aria-label="<?php esc_attr_e( 'Footer navigation', 'crowned-by-zohbug-wp' ); ?>">
				<?php
				wp_nav_menu(
					array(
						'theme_location' => 'footer',
						'container'      => false,
						'menu_class'     => 'footer-menu',
						'depth'          => 1,
						'fallback_cb'    => false,
						'items_wrap'     => '<h3>' . esc_html__( 'Explore', 'crowned-by-zohbug-wp' ) . '</h3><ul role="list">%3$s</ul>',
					)
				);
				?>
			</nav>
		<?php else : ?>
			<div class="footer-col">
				<h3><?php esc_html_e( 'Shop', 'crowned-by-zohbug-wp' ); ?></h3>
				<ul role="list">
					<?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?>
						<li><a href="<?php echo esc_url( wc_get_page_permalink( 'shop' ) ); ?>"><?php esc_html_e( 'All Wigs', 'crowned-by-zohbug-wp' ); ?></a></li>
					<?php endif; ?>
					<li><a href="<?php echo esc_url( home_url( '/custom-orders/' ) ); ?>"><?php esc_html_e( 'Custom Wigs', 'crowned-by-zohbug-wp' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/lookbook/' ) ); ?>"><?php esc_html_e( 'Lookbook', 'crowned-by-zohbug-wp' ); ?></a></li>
				</ul>
			</div>
			<div class="footer-col">
				<h3><?php esc_html_e( 'Information', 'crowned-by-zohbug-wp' ); ?></h3>
				<ul role="list">
					<li><a href="<?php echo esc_url( home_url( '/about/' ) ); ?>"><?php esc_html_e( 'About', 'crowned-by-zohbug-wp' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/wig-care/' ) ); ?>"><?php esc_html_e( 'Wig Care', 'crowned-by-zohbug-wp' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/faqs/' ) ); ?>"><?php esc_html_e( 'FAQs', 'crowned-by-zohbug-wp' ); ?></a></li>
					<li><a href="<?php echo esc_url( home_url( '/contact/' ) ); ?>"><?php esc_html_e( 'Contact', 'crowned-by-zohbug-wp' ); ?></a></li>
				</ul>
			</div>
			<div class="footer-col">
				<h3><?php esc_html_e( 'Account', 'crowned-by-zohbug-wp' ); ?></h3>
				<ul role="list">
					<?php if ( function_exists( 'wc_get_page_permalink' ) ) : ?>
						<li><a href="<?php echo esc_url( wc_get_page_permalink( 'myaccount' ) ); ?>"><?php esc_html_e( 'My Account', 'crowned-by-zohbug-wp' ); ?></a></li>
					<?php endif; ?>
					<li><a href="<?php echo esc_url( home_url( '/reviews/' ) ); ?>"><?php esc_html_e( 'Reviews', 'crowned-by-zohbug-wp' ); ?></a></li>
				</ul>
			</div>
		<?php endif; ?>
	</div>

	<div class="container footer-bottom">
		<p>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php esc_html_e( 'Crowned by Zohbug. All Rights Reserved.', 'crowned-by-zohbug-wp' ); ?></p>
		<nav aria-label="<?php esc_attr_e( 'Policies', 'crowned-by-zohbug-wp' ); ?>">
			<a href="<?php echo esc_url( home_url( '/faqs/#privacy' ) ); ?>"><?php esc_html_e( 'Privacy Policy', 'crowned-by-zohbug-wp' ); ?></a>
			<a href="<?php echo esc_url( home_url( '/faqs/#terms' ) ); ?>"><?php esc_html_e( 'Terms & Conditions', 'crowned-by-zohbug-wp' ); ?></a>
		</nav>
		<div class="pay-chips" aria-label="<?php esc_attr_e( 'Accepted payment methods', 'crowned-by-zohbug-wp' ); ?>">
			<?php foreach ( array( 'Paystack', 'Flutterwave', 'Stripe', 'PayPal', 'Visa', 'Mastercard', 'Verve' ) as $pay ) : ?>
				<span class="pay-chip"><?php echo esc_html( $pay ); ?></span>
			<?php endforeach; ?>
		</div>
	</div>
</footer>

<?php wp_footer(); ?>
</body>
</html>
