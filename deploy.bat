@echo off
echo Building Legacy E-Commerce Dashboard for Production...
echo.

echo Installing dependencies...
call npm install

echo.
echo Building application...
call ng build --prod --aot --build-optimizer

echo.
echo Build completed successfully!
echo Files are ready in the dist/ directory.
echo.

echo To serve locally, run: ng serve --prod
echo To deploy, copy contents of dist/ to your web server.

pause